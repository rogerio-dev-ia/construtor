#!/usr/bin/env node
// ============================================================
// Construtor — clone.js
// Fábrica de Sites Automatizada (v1.0)
// ============================================================
// Usage:
//   node .tool/clone.js --url <url> --name <slug>
//   node .tool/clone.js --url <url> --name <slug> --dry-run
//   node .tool/clone.js --list-drafts
//   node .tool/clone.js --resume <slug>
// ============================================================

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, copyFileSync } from 'fs';
import { readFile, writeFile, mkdir, rm, stat, readdir, copyFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join, extname, basename } from 'path';
import { execSync } from 'child_process';
import { createInterface } from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ─── Configurações ────────────────────────────────────────────────────────────
const MANIFEST_PATH = join(__dirname, 'manifest.json');
const DRAFTS_DIR = join(__dirname, '_drafts');
const CLIENTS_DIR = join(__dirname, '..', '..', 'clientes');
const TEMPLATE_DIR = join(__dirname, '..');
const REGISTRO_PATH = join(CLIENTS_DIR, '_registro.json');
const API_URL = 'http://localhost:8000';
const SCORE_THRESHOLD = 70;

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));

// ─── Cores no terminal ────────────────────────────────────────────────────────
const c = {
    reset: '\x1b[0m',
    bold: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    gray: '\x1b[90m',
    bgBlue: '\x1b[44m',
};
const bold = (s) => `${c.bold}${s}${c.reset}`;
const red = (s) => `${c.red}${s}${c.reset}`;
const green = (s) => `${c.green}${s}${c.reset}`;
const yellow = (s) => `${c.yellow}${s}${c.reset}`;
const cyan = (s) => `${c.cyan}${s}${c.reset}`;
const gray = (s) => `${c.gray}${s}${c.reset}`;

// ─── Utilitários ──────────────────────────────────────────────────────────────

/** Converte HEX (#RRGGBB) para a string HSL usada no tailwind: "H S% L%" */
function hexToHSL(hex) {
    hex = hex.replace(/^#/, '');
    if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/** Faz prompt interativo no terminal */
function prompt(rl, question) {
    return new Promise(resolve => rl.question(question, resolve));
}

/** Lê o valor de um campo do JSON do SiteExtractor usando json_path do manifest */
function getFieldFromJson(json, jsonPath) {
    if (!jsonPath || !json) return null;

    // Notações especiais (markdown)
    if (jsonPath.startsWith('markdown:')) {
        const md = json.markdown || '';
        if (jsonPath === 'markdown:h1') {
            const match = md.match(/^#\s+(.+)/m);
            return match ? match[1].trim() : null;
        }
        if (jsonPath === 'markdown:h2_about') {
            const match = md.match(/##\s+(?:Sobre|About|Quem Somos|Quem somos)[^\n]*\n+([\s\S]+?)(?=\n##|\n#|$)/i);
            return match ? match[1].trim().substring(0, 400) : null;
        }
        return null;
    }

    // Notação de array com query: contacts.social[?platform==instagram].url
    if (jsonPath.includes('[?')) {
        const [basePath, rest] = jsonPath.split('[?');
        const [condition, propPart] = rest.split(']');
        const [condKey, condVal] = condition.split('==');
        const prop = propPart?.replace(/^\./, '') || null;
        const arr = getNestedValue(json, basePath);
        if (!Array.isArray(arr)) return null;
        const item = arr.find(x => x[condKey.trim()] === condVal.trim());
        return item ? (prop ? item[prop] : item) : null;
    }

    // Notação de array com índice: metadata.contacts.phones[0]
    if (jsonPath.includes('[')) {
        const match = jsonPath.match(/^(.+?)\[(\d+)\]$/);
        if (match) {
            const arr = getNestedValue(json, match[1]);
            return Array.isArray(arr) ? arr[parseInt(match[2])] ?? null : null;
        }
    }

    return getNestedValue(json, jsonPath);
}

function getNestedValue(obj, path) {
    return path.split('.').reduce((cur, key) => cur != null ? cur[key] : null, obj);
}

// Download via fetch (Node 18+)
async function downloadImage(url, destPath) {
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const buffer = await response.arrayBuffer();
        await writeFile(destPath, Buffer.from(buffer));
        return true;
    } catch (e) {
        console.warn(yellow(`  ⚠ Não foi possível baixar imagem: ${url} — ${e.message}`));
        return false;
    }
}

/** Copia um diretório recursivamente, excluindo padrões */
async function copyDir(src, dest, excludes = ['node_modules', '.git', '.tool/_drafts']) {
    await mkdir(dest, { recursive: true });
    const entries = await readdir(src, { withFileTypes: true });
    for (const entry of entries) {
        const srcPath = join(src, entry.name);
        const destPath = join(dest, entry.name);
        // Checa exclusões (verifica se algum padrão está no caminho)
        const relativeSrc = srcPath.replace(TEMPLATE_DIR, '').replace(/\\/g, '/');
        if (excludes.some(ex => relativeSrc.includes(ex.replace(/\//g, '\\').replace(/\//g, '/')))) continue;
        if (excludes.some(ex => entry.name === ex)) continue;

        if (entry.isDirectory()) {
            await copyDir(srcPath, destPath, excludes);
        } else {
            await copyFile(srcPath, destPath);
        }
    }
}

// ─── Phase 1: CLI Parsing ─────────────────────────────────────────────────────

function parseArgs() {
    const args = process.argv.slice(2);
    const parsed = {};
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--dry-run') { parsed.dryRun = true; }
        else if (arg === '--list-drafts') { parsed.listDrafts = true; }
        else if (arg === '--url') { parsed.url = args[++i]; }
        else if (arg === '--name') { parsed.name = args[++i]; }
        else if (arg === '--resume') { parsed.resume = args[++i]; }
    }
    return parsed;
}

function toSlug(name) {
    return name.toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

// ─── Phase 1b: Gerenciamento de Drafts ───────────────────────────────────────

function getDraftPath(slug) {
    return join(DRAFTS_DIR, `${slug}-draft.json`);
}

function saveDraft(draft) {
    if (!existsSync(DRAFTS_DIR)) mkdirSync(DRAFTS_DIR, { recursive: true });
    draft.atualizado_em = new Date().toISOString();
    writeFileSync(getDraftPath(draft.slug), JSON.stringify(draft, null, 2));
}

function loadDraft(slug) {
    const p = getDraftPath(slug);
    if (!existsSync(p)) return null;
    return JSON.parse(readFileSync(p, 'utf8'));
}

function deleteDraft(slug) {
    const p = getDraftPath(slug);
    if (existsSync(p)) rmSync(p);
}

function listDrafts() {
    if (!existsSync(DRAFTS_DIR)) return [];
    return readdirSync(DRAFTS_DIR)
        .filter(f => f.endsWith('-draft.json'))
        .map(f => {
            const draft = JSON.parse(readFileSync(join(DRAFTS_DIR, f), 'utf8'));
            const updatedAt = new Date(draft.atualizado_em);
            const agora = new Date();
            const diffMs = agora - updatedAt;
            const diffH = Math.floor(diffMs / 3600000);
            const diffD = Math.floor(diffH / 24);
            const expired = diffD >= (manifest.draft_expiry_days || 7);
            const tempoStr = diffD > 0 ? `há ${diffD}d` : `há ${diffH}h`;
            return { ...draft, _tempoStr: tempoStr, _expired: expired };
        });
}

// ─── Phase 2: SiteExtractor API ──────────────────────────────────────────────

async function callSiteExtractor(url) {
    console.log(gray(`  → Chamando SiteExtractor API: ${API_URL}/crawl`));
    try {
        const response = await fetch(`${API_URL}/crawl`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': 'crawl4ai-secret-key' // Default do SiteExtractor
            },
            body: JSON.stringify({
                url,
                formats: ["markdown", "html", "screenshot"],
                limit: 1,
                mode: "scrape"
            }),
            signal: AbortSignal.timeout(60000),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        const data = await response.json();
        return data;
    } catch (e) {
        if (e.name === 'TimeoutError') throw new Error('API timeout (60s). Verifique se o SiteExtractor está rodando em localhost:8000');
        throw new Error(`Falha na API: ${e.message}`);
    }
}

// ─── Phase 3: Motor de Diagnóstico ───────────────────────────────────────────

function runDiagnostic(json) {
    const score = json.completeness_score ?? json.score ?? 0;
    const preFilled = {};
    const missing = [];

    for (const field of manifest.fields) {
        const value = getFieldFromJson(json, field.json_path);
        const hasValue = value !== null && value !== undefined && value !== '' &&
            !(Array.isArray(value) && value.length === 0);
        if (hasValue) {
            preFilled[field.key] = value;
        } else {
            missing.push({ field: field.key, criticidade: field.criticality, grupo: field.group, label: field.label });
        }
    }

    return {
        score,
        total_fields: manifest.fields.length,
        filled: Object.keys(preFilled).length,
        missing,
        pre_filled: preFilled,
    };
}

function printDiagnostic(diag) {
    const scoreColor = diag.score >= 70 ? green : diag.score >= 40 ? yellow : red;
    console.log(`\n  ${bold('SCORE:')} ${scoreColor(diag.score + '/100')}`);
    console.log(`  ${diag.filled}/${diag.total_fields} campos extraídos\n`);

    if (Object.keys(diag.pre_filled).length > 0) {
        console.log(green('  ✅ Pré-preenchidos:'));
        for (const [k, v] of Object.entries(diag.pre_filled)) {
            let preview;
            if (Array.isArray(v)) {
                preview = `[${v.slice(0, 3).map(x => typeof x === 'object' ? '{...}' : String(x)).join(', ')}${v.length > 3 ? '...' : ''}]`;
            } else if (typeof v === 'object' && v !== null) {
                preview = JSON.stringify(v).substring(0, 60) + '...';
            } else {
                preview = String(v).replace(/\s+/g, ' ').trim().substring(0, 60);
            }
            console.log(gray(`     ${k} = ${preview}`));
        }
    }

    const obrigatorios = diag.missing.filter(m => m.criticidade === 'required');
    const recomendados = diag.missing.filter(m => m.criticidade === 'recommended');
    const opcionais = diag.missing.filter(m => m.criticidade === 'optional');

    if (obrigatorios.length > 0) {
        console.log(red(`\n  🔴 Ausentes obrigatórios (${obrigatorios.length}):`));
        obrigatorios.forEach(m => console.log(gray(`     ${m.field}  [${m.grupo}]`)));
    }
    if (recomendados.length > 0) {
        console.log(yellow(`\n  🟡 Ausentes recomendados (${recomendados.length}):`));
        recomendados.forEach(m => console.log(gray(`     ${m.field}  [${m.grupo}]`)));
    }
    if (opcionais.length > 0) {
        console.log(gray(`\n  🟢 Ignorados (opcionais, ${opcionais.length}): ${opcionais.map(m => m.field).join(', ')}`));
    }
    console.log('');
}

// ─── Phase 4: Wizard Dinâmico ────────────────────────────────────────────────

async function runWizard(draft) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });

    // Agrupa missing por grupo (excluindo opcionais)
    const relevantMissing = draft.diagnostico.missing.filter(m => m.criticidade !== 'optional');
    const groups = {};
    for (const field of relevantMissing) {
        if (!groups[field.grupo]) groups[field.grupo] = [];
        groups[field.grupo].push(field);
    }

    const groupList = Object.entries(groups);
    const totalSteps = groupList.length + 1; // +1 = Confirmação
    const startStep = draft.passo_atual ?? 0;

    console.log(cyan(`\n  🧙 Wizard Dinâmico — ${totalSteps} passos\n`));

    for (let i = startStep; i < groupList.length; i++) {
        const [groupName, fields] = groupList[i];
        console.log(bold(`\n  ─── Passo ${i + 1}/${totalSteps} — ${groupName} ───`));

        // Mostra campos já preenchidos do grupo (read-only/editável)
        const preFilled = draft.diagnostico.pre_filled;
        const groupManifest = manifest.fields.filter(f => f.group === groupName);
        for (const mField of groupManifest) {
            if (preFilled[mField.key] && !draft.dados_coletados[mField.key]) {
                const preview = Array.isArray(preFilled[mField.key])
                    ? preFilled[mField.key].join(', ')
                    : String(preFilled[mField.key]);
                console.log(green(`  ✅ ${mField.label}: `) + gray(preview.substring(0, 80)));
            }
        }

        // Coleta campos ausentes
        for (const field of fields) {
            const mField = manifest.fields.find(f => f.key === field.field);
            const isRequired = field.criticidade === 'required';
            const marker = isRequired ? red('🔴') : yellow('🟡');
            let value = null;

            while (!value) {
                const input = await prompt(rl, `  ${marker} ${mField.label}: `);
                value = input.trim();
                if (!value && !isRequired) { value = null; break; }
                if (!value && isRequired) { console.log(red('  ⚠ Campo obrigatório!')); }
            }

            if (value !== null) draft.dados_coletados[field.field] = value;
        }

        draft.passo_atual = i + 1;
        saveDraft(draft);
        console.log(green(`  💾 Progresso salvo.`));
    }

    // Passo final: Serviços (lista especial)
    if (draft.dados_coletados.SERVICES && typeof draft.dados_coletados.SERVICES === 'string') {
        draft.dados_coletados.SERVICES = draft.dados_coletados.SERVICES.split(',').map(s => s.trim()).filter(Boolean);
    }

    // Passo Confirmação
    console.log(bold(`\n  ─── Passo ${totalSteps}/${totalSteps} — Confirmação ───\n`));
    const allData = { ...draft.diagnostico.pre_filled, ...draft.dados_coletados };
    for (const [k, v] of Object.entries(allData)) {
        const preview = Array.isArray(v) ? v.join(', ') : String(v);
        console.log(`  ${cyan(k.padEnd(20))} ${preview.substring(0, 70)}`);
    }
    console.log('');

    const confirm = await prompt(rl, `  ${bold('Confirmar e gerar o site?')} [S/n]: `);
    rl.close();

    if (confirm.trim().toLowerCase() === 'n') {
        console.log(yellow('\n  ⏸ Geração cancelada. Draft preservado.'));
        process.exit(0);
    }

    return allData;
}

// ─── Phase 5: Motor de População ──────────────────────────────────────────────

/** Aplica os dados no Index.tsx clonado */
async function populateIndexTsx(clientDir, data) {
    const indexPath = join(clientDir, 'src', 'pages', 'Index.tsx');
    let content = await readFile(indexPath, 'utf8');

    // Mapeia constantes simples
    const simpleMap = {
        PHONE_NUMBER: data.PHONE_NUMBER || '',
        PHONE_HREF: data.PHONE_NUMBER ? `tel:${data.PHONE_NUMBER.replace(/\D/g, '')}` : '',
        EMAIL: data.EMAIL || '',
        WHATSAPP_URL: data.WHATSAPP_URL ? `https://wa.me/${data.WHATSAPP_URL.replace(/\D/g, '')}` : '',
        ADDRESS: data.ADDRESS || '',
        BUSINESS_HOURS: Array.isArray(data.BUSINESS_HOURS)
            ? data.BUSINESS_HOURS.map(h => {
                const dayMap = { Monday: 'Segunda', Tuesday: 'Terça', Wednesday: 'Quarta', Thursday: 'Quinta', Friday: 'Sexta', Saturday: 'Sábado', Sunday: 'Domingo' };
                if (typeof h === 'object' && h !== null) {
                    let day = h.day || h.label || h.dia || h.dayOfWeek || '';
                    if (Array.isArray(day)) day = day.map(d => dayMap[d] || d).join(', ');
                    else if (typeof day === 'string') day = dayMap[day] || day;
                    const hours = h.hours || h.value || h.horario || h.time || (h.opens ? `${h.opens}-${h.closes}` : '');
                    return day ? `${day}: ${hours}` : hours;
                }
                return String(h);
            }).join(' | ')
            : (data.BUSINESS_HOURS || ''),
    };

    for (const [key, value] of Object.entries(simpleMap)) {
        // Substitui a string entre aspas na linha da constante
        const regex = new RegExp(`(const ${key}\\s*=\\s*")[^"]*(")`);
        content = content.replace(regex, `$1${value}$2`);
    }

    // Substitui BRAND_NAME por LOGO nas ocorrências principais (Header e Footer)
    if (data.LOGO_IMAGE) {
        // Encontra a div do header e a div do footer e substitui pela imagem
        content = content.replace(
            /<div className="font-bold text-xl tracking-tight">BRAND_NAME<\/div>/,
            `<img src="/assets/logo.png" alt="${data.COMPANY_NAME || 'Logo'}" className="h-10 w-auto" />`
        );
        content = content.replace(
            /<div className="font-bold text-xl text-foreground">BRAND_NAME<\/div>/,
            `<img src="/assets/logo.png" alt="${data.COMPANY_NAME || 'Logo'}" className="h-10 w-auto opacity-70" />`
        );
        content = content.replace(/BRAND_NAME/g, data.COMPANY_NAME); // Substitui os demais pelo texto
    } else if (data.COMPANY_NAME) {
        content = content.replace(/BRAND_NAME/g, data.COMPANY_NAME);
    }

    // Substitui Título do Hero (H1)
    if (data.HERO_TEXT) {
        content = content.replace(
            /<h1[^>]*>[\s\S]*?<\/h1>/,
            (match) => match.replace(/>[\s\S]*?</, `>${data.HERO_TEXT.replace(/\n/g, '<br />')}<`)
        );
    }

    // Substitui tagline no Hero (texto hardcoded no parágrafo abaixo do H1)
    if (data.TAGLINE) {
        content = content.replace(
            /Este é um template de alta performance[^<]*/,
            data.TAGLINE
        );
    }

    // Substitui Services (array no TSX)
    if (data.SERVICES) {
        const services = Array.isArray(data.SERVICES) ? data.SERVICES : [data.SERVICES];
        const servicesArray = services.slice(0, 3).map((title, i) => {
            const nums = ['01', '02', '03'];
            return `        { num: "${nums[i]}", title: "${title}", desc: "Descreva aqui o serviço: ${title}." }`;
        }).join(',\n');
        content = content.replace(
            /const services = \[[\s\S]*?\];/,
            `const services = [\n${servicesArray}\n    ];`
        );
    }

    // Redes Sociais
    if (data.INSTAGRAM_URL) {
        content = content.replace(/href="#"([^>]*><Instagram)/g, `href="${data.INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer"$1`);
    } else {
        content = content.replace(/<a[^>]*href="#"[^>]*><Instagram[\s\S]*?<\/a>/g, '');
    }
    content = content.replace(/<a[^>]*href="#"[^>]*><Linkedin[\s\S]*?<\/a>/g, ''); // Oculta LinkedIn se não tem suporte

    // Injeta Imagens
    if (data.HERO_IMAGE) {
        // Substitui import para usar no mapa como fallback
        content = content.replace(/import placeholder from "@\/assets\/placeholder\.svg";/, `import placeholder from "/assets/hero.jpg";`);

        // Injeta a tag da imagem de verdade na seção hero, logo após os botões!
        content = content.replace(
            /<\/section>\s*\{\/\* Info Section \/ Serviços \*\/\}/,
            `    <div className="mt-16 max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-border">\n                        <img src="/assets/hero.jpg" alt="Hero" className="w-full h-auto max-h-[600px] object-cover" />\n                    </div>\n                </section>\n\n                {/* Info Section / Serviços */}`
        );
    }

    await writeFile(indexPath, content, 'utf8');
}

/** Aplica as cores HSL no index.css clonado */
async function populateColors(clientDir, data) {
    const cssPath = join(clientDir, 'src', 'index.css');
    let content = await readFile(cssPath, 'utf8');

    if (data.COLOR_PRIMARY && data.COLOR_PRIMARY.startsWith('#')) {
        const hsl = hexToHSL(data.COLOR_PRIMARY);
        content = content.replace(/(--primary:\s*)[^;]+;/, `$1${hsl};`);
        // Aplica também no dark mode
        content = content.replace(/(\.dark\s*\{[\s\S]*?--primary:\s*)[^;]+;/, `$1${hsl};`);
        console.log(gray(`     COLOR_PRIMARY ${data.COLOR_PRIMARY} → HSL(${hsl})`));
    }
    if (data.COLOR_SECONDARY && data.COLOR_SECONDARY.startsWith('#')) {
        const hsl = hexToHSL(data.COLOR_SECONDARY);
        content = content.replace(/(--secondary:\s*)[^;]+;/, `$1${hsl};`);
        console.log(gray(`     COLOR_SECONDARY ${data.COLOR_SECONDARY} → HSL(${hsl})`));
    }

    // Novas cores extras
    if (data.COLOR_ACCENT && data.COLOR_ACCENT.startsWith('#')) {
        const hsl = hexToHSL(data.COLOR_ACCENT);
        content = content.replace(/(--accent:\s*)[^;]+;/, `$1${hsl};`);
        console.log(gray(`     COLOR_ACCENT ${data.COLOR_ACCENT} → HSL(${hsl})`));
    }

    // Calcula contraste caso tenhamos as duas cores
    const getLuminance = (hex) => {
        let r = parseInt(hex.substring(1, 3), 16) / 255;
        let g = parseInt(hex.substring(3, 5), 16) / 255;
        let b = parseInt(hex.substring(5, 7), 16) / 255;
        r = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
        g = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
        b = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    let bgLuminance = 1.0; // Assume fundo claro como base do template

    if (data.COLOR_BACKGROUND && data.COLOR_BACKGROUND.startsWith('#')) {
        bgLuminance = getLuminance(data.COLOR_BACKGROUND);
        const hsl = hexToHSL(data.COLOR_BACKGROUND);
        content = content.replace(/(--background:\s*)[^;]+;/, `$1${hsl};`);
        console.log(gray(`     COLOR_BACKGROUND ${data.COLOR_BACKGROUND} → HSL(${hsl})`));
    }

    if (data.COLOR_TEXT && data.COLOR_TEXT.startsWith('#')) {
        const textLuminance = getLuminance(data.COLOR_TEXT);
        // Calcula a razão de contraste (L1 + 0.05) / (L2 + 0.05)
        const l1 = Math.max(bgLuminance, textLuminance);
        const l2 = Math.min(bgLuminance, textLuminance);
        const contrast = (l1 + 0.05) / (l2 + 0.05);

        // Se o contraste for menor que 4.5 (Padrão AA Mínimo), ignora a cor de texto extraída
        // e usa uma cor escura padrão (já que o template é base clara)
        if (contrast < 4.5) {
            console.log(yellow(`     ⚠ COLOR_TEXT ${data.COLOR_TEXT} ignorado devido a baixo contraste com o fundo.`));
        } else {
            const hsl = hexToHSL(data.COLOR_TEXT);
            content = content.replace(/(--foreground:\s*)[^;]+;/, `$1${hsl};`);
            console.log(gray(`     COLOR_TEXT ${data.COLOR_TEXT} → HSL(${hsl})`));
        }
    }

    await writeFile(cssPath, content, 'utf8');
}

/** Baixa imagens e atualiza referências */
async function populateImages(clientDir, data) {
    const assetsDir = join(clientDir, 'public', 'assets');
    await mkdir(assetsDir, { recursive: true });

    const imageMap = { HERO_IMAGE: 'hero.jpg', ABOUT_IMAGE: 'about.jpg', LOGO_IMAGE: 'logo.png' };
    for (const [key, filename] of Object.entries(imageMap)) {
        const url = data[key];
        if (!url || !url.startsWith('http')) continue;
        const destPath = join(assetsDir, filename);
        process.stdout.write(gray(`     Baixando ${key} (${filename})... `));
        const ok = await downloadImage(url, destPath);
        if (ok) console.log(green('✓'));
    }
}

/** Registra o cliente em _registro.json */
function registerClient(slug, data, score, mode) {
    let registro = { clientes: [] };
    if (existsSync(REGISTRO_PATH)) {
        try { registro = JSON.parse(readFileSync(REGISTRO_PATH, 'utf8')); } catch { }
    }
    // Remove registro antigo se existir
    registro.clientes = registro.clientes.filter(c => c.id !== slug);
    registro.clientes.push({
        id: slug,
        nome: data.COMPANY_NAME || slug,
        url_origem: data._url_origem || '',
        score_extracao: score,
        gerado_em: new Date().toISOString(),
        modo_geracao: mode,
        status: 'em_revisao',
    });
    writeFileSync(REGISTRO_PATH, JSON.stringify(registro, null, 2));
}

/** Salva o log de geração dentro do projeto do cliente */
async function saveGenerationLog(clientDir, logData) {
    await writeFile(
        join(clientDir, '.generation-log.json'),
        JSON.stringify(logData, null, 2)
    );
}

// ─── Orquestrador Principal ──────────────────────────────────────────────────

async function main() {
    const args = parseArgs();

    console.log(bold(cyan('\n  🏭 Construtor de Sites v1.0\n')));

    // ── Comando: --list-drafts ───────────────────────────────────────────────
    if (args.listDrafts) {
        const drafts = listDrafts();
        if (drafts.length === 0) {
            console.log(gray('  Nenhuma sessão interrompida encontrada.\n'));
        } else {
            console.log(bold('  Sessões interrompidas:\n'));
            for (const d of drafts) {
                const status = d._expired ? red('[EXPIRADO]') : '';
                console.log(`  ${cyan(d.slug.padEnd(25))} passo ${d.passo_atual}/?  ${gray(d._tempoStr)}  ${status}`);
            }
            console.log(gray('\n  Use --resume <slug> para retomar.\n'));
        }
        return;
    }

    // ── Comando: --resume <slug> ─────────────────────────────────────────────
    if (args.resume) {
        const draft = loadDraft(args.resume);
        if (!draft) {
            console.error(red(`  ✗ Nenhum draft encontrado para "${args.resume}"\n`));
            process.exit(1);
        }

        const updatedAt = new Date(draft.atualizado_em);
        const diffH = Math.floor((new Date() - updatedAt) / 3600000);
        console.log(yellow(`  ⚠  Sessão interrompida encontrada para "${draft.slug}" (salva há ${diffH}h)`));
        console.log(gray(`     Retomando do passo ${draft.passo_atual + 1}...\n`));

        const allData = await runWizard(draft);
        await generateSite(args.resume, draft.url_origem, draft.diagnostico, allData, args.dryRun, 'wizard');
        return;
    }

    // ── Comando: --url + --name ──────────────────────────────────────────────
    if (!args.url || !args.name) {
        console.log([
            `  ${bold('Uso:')}`,
            `    node .tool/clone.js --url <url> --name <slug>`,
            `    node .tool/clone.js --url <url> --name <slug> --dry-run`,
            `    node .tool/clone.js --list-drafts`,
            `    node .tool/clone.js --resume <slug>\n`,
        ].join('\n'));
        process.exit(1);
    }

    const slug = toSlug(args.name);
    const clientDir = join(CLIENTS_DIR, slug);

    // Verifica se já existe
    if (existsSync(clientDir) && !args.dryRun) {
        console.log(yellow(`  ⚠  A pasta "${slug}" já existe em clientes/`));
        const rl = createInterface({ input: process.stdin, output: process.stdout });
        const resp = await prompt(rl, '   Sobrescrever? [s/N]: ');
        rl.close();
        if (resp.trim().toLowerCase() !== 's') {
            console.log(gray('  Operação cancelada.\n'));
            process.exit(0);
        }
        rmSync(clientDir, { recursive: true, force: true });
    }

    // Verifica draft existente
    const existingDraft = loadDraft(slug);
    if (existingDraft && !args.dryRun) {
        const diffH = Math.floor((new Date() - new Date(existingDraft.atualizado_em)) / 3600000);
        console.log(yellow(`  ⚠  Sessão interrompida encontrada para "${slug}" (salva há ${diffH}h)`));
        const rl = createInterface({ input: process.stdin, output: process.stdout });
        const resp = await prompt(rl, `   [R]etomar / [N]ovo começo / [C]ancelar: `);
        rl.close();
        if (resp.trim().toLowerCase() === 'r') {
            const allData = await runWizard(existingDraft);
            await generateSite(slug, args.url, existingDraft.diagnostico, allData, args.dryRun, 'wizard');
            return;
        } else if (resp.trim().toLowerCase() === 'c') {
            process.exit(0);
        }
        // 'n' = novo começo, apaga draft
        deleteDraft(slug);
    }

    // ── Phase 2: Chama SiteExtractor ────────────────────────────────────────
    console.log(`  🌐 Extraindo dados de: ${cyan(args.url)}`);
    let json;
    try {
        json = await callSiteExtractor(args.url);
    } catch (e) {
        console.error(red(`\n  ✗ Erro na extração: ${e.message}\n`));
        process.exit(1);
    }

    if (!json.success && json.success !== undefined) {
        console.error(red(`  ✗ SiteExtractor retornou erro: ${json.error || 'desconhecido'}\n`));
        process.exit(1);
    }

    // ── Phase 3: Diagnóstico ─────────────────────────────────────────────────
    const diag = runDiagnostic(json);
    printDiagnostic(diag);

    if (args.dryRun) {
        console.log(yellow('  [DRY-RUN] Simulação concluída. Nenhum arquivo foi criado.\n'));
        return;
    }

    // ── Phase 4: Wizard ou Auto-populate ─────────────────────────────────────
    let allData;
    let genMode;

    if (diag.score >= SCORE_THRESHOLD) {
        console.log(green(`  ✅ Score ${diag.score} ≥ ${SCORE_THRESHOLD} — Modo automático!`));
        allData = { ...diag.pre_filled, _url_origem: args.url };
        genMode = 'automatico';
    } else {
        console.log(yellow(`  ⚠  Score ${diag.score} < ${SCORE_THRESHOLD} — Ativando Wizard...\n`));

        const draft = {
            slug,
            url_origem: args.url,
            criado_em: new Date().toISOString(),
            atualizado_em: new Date().toISOString(),
            passo_atual: 0,
            diagnostico: diag,
            dados_coletados: {},
        };
        saveDraft(draft);
        console.log(gray(`  💾 Draft criado: .tool/_drafts/${slug}-draft.json\n`));

        const wizardData = await runWizard(draft);
        allData = { ...wizardData, _url_origem: args.url };
        genMode = 'wizard';
    }

    await generateSite(slug, args.url, diag, allData, false, genMode);
}

// ─── Geração do Site ──────────────────────────────────────────────────────────

async function generateSite(slug, url, diag, allData, dryRun, mode) {
    const clientDir = join(CLIENTS_DIR, slug);
    const startTime = Date.now();

    console.log(bold(`\n  🚀 Gerando site: ${slug}\n`));

    let clonedOk = false;
    try {
        // 1. Clona template
        process.stdout.write(gray('  [1/5] Clonando template... '));
        await copyDir(TEMPLATE_DIR, clientDir, ['node_modules', '.git']);
        clonedOk = true;
        console.log(green('✓'));

        // 2. Baixa imagens
        process.stdout.write(gray('  [2/5] Baixando imagens...\n'));
        await populateImages(clientDir, allData);

        // 3. Converte e aplica cores
        process.stdout.write(gray('  [3/5] Aplicando cores (HEX→HSL)...\n'));
        await populateColors(clientDir, allData);
        console.log(green('  ✓'));

        // 4. Injeta constantes no Index.tsx
        process.stdout.write(gray('  [4/5] Populando Index.tsx... '));
        await populateIndexTsx(clientDir, allData);
        console.log(green('✓'));

        // 5. Instala dependências (npm install)
        process.stdout.write(gray('  [5/6] Instalando dependências (npm install)... '));
        try {
            execSync('npm install', { cwd: clientDir, stdio: 'ignore' });
            console.log(green('✓'));
        } catch (e) {
            console.log(yellow('⚠ Erro ao instalar dependências. Tente rodar manualmente.'));
        }

        // 6. Registra e salva log
        process.stdout.write(gray('  [6/6] Registrando... '));
        registerClient(slug, allData, diag.score, mode);
        await saveGenerationLog(clientDir, {
            slug, url_origem: url, score: diag.score,
            modo: mode, gerado_em: new Date().toISOString(),
            campos: diag, duracao_ms: Date.now() - startTime,
        });
        deleteDraft(slug);
        console.log(green('✓'));

        // Aviso de imagens
        console.log(gray(`  ⚠  AVISO LEGAL: As imagens foram capturadas de ${allData.COMPANY_NAME}. Verifique os direitos autorais. Validação manual necessária.`));

        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(bold(green(`  ✅ Site criado em clientes/${slug}/  (${elapsed}s)\n`)));

        // Desativado a pedido do usuário: abrir VS Code automaticamente
        // try {
        //     console.log(gray(`  → Abrindo VS Code...`));
        //     execSync(`code "${clientDir}"`);
        // } catch (e) { }
    } catch (e) {
        console.error(red(`\n  ✗ Erro durante a geração: ${e.message}`));
        console.error(gray(e.stack));
        if (clonedOk) {
            console.log(gray('\n  🧹 Fazendo rollback (removendo pasta parcial)...'));
            rmSync(clientDir, { recursive: true, force: true });
        }
        process.exit(1);
    }
}

// ─── Entry Point ──────────────────────────────────────────────────────────────
main().catch(e => {
    console.error(red(`\n  ✗ Erro fatal: ${e.message}\n`));
    process.exit(1);
});
