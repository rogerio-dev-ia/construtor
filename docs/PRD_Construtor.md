# PRD — Fábrica de Sites Automatizada

**Versão:** 1.0 | **Status:** Rascunho | **Data:** 2026-02-21

---

## 1. Visão e Problema

### O Problema
Criar um novo site para um cliente exige trabalho repetitivo: configurar ambiente, ajustar identidade visual, preencher contatos e conteúdo. Esse processo demora horas mesmo com um chassi (template) pronto.

### A Visão
Um sistema de linha de produção onde, a partir da **URL de um site existente do cliente**, o sistema:
1. Extrai os dados automaticamente (via `SiteExtractor`).
2. Cria um novo projeto de site com o chassi `Base-v2-Static` já populado.
3. Se os dados forem insuficientes, um **Wizard** coleta o restante de forma guiada.
4. Entrega um projeto pronto para ajustes manuais finos e deploy.

### Definição de "Pronto"
Um site novo gerado em **< 5 minutos**, com identidade visual, contatos e conteúdo básico preenchidos, pronto para revisão humana e deploy.

---

## 2. Usuários e Personas

| Persona | Perfil | Cenário de Uso |
|---|---|---|
| **Rogério (Produtor)** | Dev/Designer que mantém o sistema | Gera sites para novos clientes. Conhece o terminal e o código. |
| **Futuro Operador** | Assistente sem conhecimento técnico | Usa a interface visual (Wizard) para preencher dados sem tocar em código. |

---

## 3. Arquitetura de Pastas

```
D:\projetos\construtor\           # 🏠 Raiz do sistema
├── template\                    # 🔒 Chassi imutável (migrado de D:\projetos\refactoring\renoviweb\template)
│   ├── src\
│   ├── public\
│   ├── .tool\                   # Scripts de automação (clone.js, populate.js)
│   │   ├── _drafts\             # Sessões interrompidas do Wizard
│   │   └── manifest.json        # Manifesto de campos do template
│   └── package.json
└── clientes\                    # Projetos gerados pelo Construtor
    ├── advocacia-mendes\        # Exemplo: site clonado e populado
    ├── clinica-xyz\
    └── _registro.json           # Índice de todos os clientes gerados
```

### Regra de Ouro
O diretório `template\` é protegido. O script de clonagem **nunca** modifica o template original.

### Migração Inicial (Setup)
Antes de usar o Construtor pela primeira vez:
1. Criar a pasta `D:\projetos\construtor\`.
2. Copiar (ou mover) `D:\projetos\refactoring\renoviweb\template` para `D:\projetos\construtor\template`.
3. Criar a pasta vazia `D:\projetos\construtor\clientes\`.
4. Criar `D:\projetos\construtor\template\.tool\` com os scripts de automação.
5. Adicionar `_drafts\` e `manifest.json` ao `.tool\`.

---

## 4. Fluxo Principal (Happy Path — Score ≥ 70)

```mermaid
graph TD
    A[Trigger: Ferramenta Flutuante ou CLI] --> B[Usuário informa URL do cliente]
    B --> C[Chamar API SiteExtractor]
    C --> D{Score ≥ 70?}
    D -- Sim --> E[Clonar pasta template → clientes/slug]
    E --> F[Download de Imagens]
    F --> G[Converter Cores HEX → HSL]
    G --> H[Popular constantes do Index.tsx]
    H --> I[Registrar em _registro.json]
    I --> J[✅ Abrir VS Code no novo projeto]
```

---

## 5. Fluxo com Dados Insuficientes (Score < 70)

### 5.1 Arquitetura: Manifesto → Diagnóstico → Wizard

O coração do sistema de qualidade é a comparação entre o que o **template exige** e o que o **JSON entregou**. Esse gap determina exatamente o que o Wizard vai perguntar.

```mermaid
graph TD
    C[JSON do SiteExtractor] --> D{Score < 70?}
    D -- Não --> AUTO[Popula automaticamente]
    D -- Sim --> DIAG[Motor de Diagnóstico]
    MANIFEST[Manifesto de Campos do Template] --> DIAG
    DIAG --> DELTA[Gera Lista de Campos Ausentes/Inválidos]
    DELTA --> WIZ[Wizard Dinâmico: mostra APENAS os campos do delta]
    WIZ --> MERGE[Mescla dados do JSON + dados do Wizard]
    MERGE --> E[Clonar e Popular]
```

### 5.2 Manifesto de Campos do Template

Este é o **contrato** do template. Define cada campo necessário, sua criticidade e sua origem no JSON.

| Campo | Criticidade | Caminho no JSON | Grupo Wizard |
|---|---|---|---|
| `COMPANY_NAME` | 🔴 Obrigatório | `metadata.title` | Identidade |
| `TAGLINE` | 🟡 Recomendado | `metadata.description` | Identidade |
| `COLOR_PRIMARY` | 🔴 Obrigatório | `metadata.brand_colors.primary` | Identidade |
| `COLOR_SECONDARY` | 🟡 Recomendado | `metadata.brand_colors.secondary` | Identidade |
| `PHONE_NUMBER` | 🔴 Obrigatório | `metadata.contacts.phones[0]` | Contato |
| `EMAIL` | 🟡 Recomendado | `metadata.contacts.emails[0]` | Contato |
| `WHATSAPP_URL` | 🔴 Obrigatório | `metadata.contacts.whatsapp` | Contato |
| `ADDRESS` | 🟡 Recomendado | `structured_data.address.streetAddress` | Contato |
| `INSTAGRAM_URL` | 🟢 Opcional | `contacts.social[instagram]` | Contato |
| `BUSINESS_HOURS` | 🟡 Recomendado | `structured_data.openingHoursSpecification` | Horários |
| `HERO_TEXT` | 🟡 Recomendado | `markdown` (parsed - h1 + p) | Conteúdo |
| `ABOUT_TEXT` | 🟡 Recomendado | `markdown` (parsed - h2 Sobre) | Conteúdo |
| `SERVICES[]` | 🔴 Obrigatório | `metadata.headings.h3[]` | Conteúdo |
| `HERO_IMAGE` | 🟡 Recomendado | `metadata.images[0]` | Imagens |
| `ABOUT_IMAGE` | 🟢 Opcional | `metadata.images[1]` | Imagens |

### 5.3 Motor de Diagnóstico

Após receber o JSON, o motor executa um **field-by-field check**, gerando um relatório de diagnóstico:

```json
{
  "score": 62,
  "total_fields": 15,
  "filled": 9,
  "missing": [
    { "field": "COLOR_PRIMARY",  "criticidade": "obrigatorio", "grupo": "Identidade" },
    { "field": "BUSINESS_HOURS", "criticidade": "recomendado", "grupo": "Horários" },
    { "field": "SERVICES",       "criticidade": "obrigatorio", "grupo": "Conteúdo" },
    { "field": "HERO_IMAGE",     "criticidade": "recomendado", "grupo": "Imagens" }
  ],
  "pre_filled": {
    "COMPANY_NAME":  "Clínica X",
    "PHONE_NUMBER":  "(37) 3016-7178",
    "WHATSAPP_URL":  "wa.me/5537...",
    "EMAIL":         "contato@..."
  }
}
```

> [!IMPORTANT]
> O motor só ativa o Wizard para os **campos `obrigatorio` ausentes**. Campos `recomendado` ausentes são coletados no Wizard mas marcados como opcionais. Campos `opcional` ausentes são simplesmente ignorados.

### 5.4 Wizard Dinâmico (Movido pelo Diagnóstico)

O Wizard **não tem passos fixos**. Ele é construído em tempo de execução com base no diagnóstico:

1. **Agrupa os campos ausentes por `grupo`** do Manifesto (Identidade, Contato, Horários, etc.).
2. **Cada grupo com ≥ 1 campo ausente vira um passo do Wizard.**
3. **Dentro de cada passo**, apenas os campos ausentes são exibidos. Os campos já preenchidos pelo JSON aparecem como **leitura (read-only)** para o operador confirmar.
4. **Campos pré-preenchidos pelo JSON** podem ser editados se o operador identificar que estão errados.
5. **O passo final é sempre a tela de Confirmação**, independente do número de grupos.

#### Exemplo: JSON com score 62, 4 campos ausentes

| Passos Gerados | Campos Exibidos |
|---|---|
| Passo 1 — Identidade | 🔴 Cor Primária (ausente) · ✅ Nome (preenchido, editável) |
| Passo 2 — Horários | 🟡 Horário de Atendimento (ausente) |
| Passo 3 — Conteúdo | 🔴 Serviços / lista (ausente) |
| Passo 4 — Imagens | 🟡 Imagem Hero (ausente) |
| Passo 5 — Confirmação | Preview completo de todos os dados |

> [!NOTE]
> Se o JSON tivesse score 90 mas fosse < 70 (ex.: apenas 1 campo obrigatório ausente), **o Wizard teria apenas 2 passos**: o grupo do campo ausente + Confirmação.

### 5.5 Persistência de Estado (Session Draft)

O Wizard **salva seu estado em disco** a cada alteração do operador, garantindo que o trabalho possa ser recuperado após interrupções.

#### Arquivo de Sessão
Localizado em: `template/.tool/_drafts/{slug}-draft.json`

```json
{
  "slug": "cliente-x",
  "url_origem": "https://site-do-cliente.com",
  "criado_em": "2026-02-21T19:00:00",
  "atualizado_em": "2026-02-21T19:25:00",
  "passo_atual": 2,
  "diagnostico": { ... },
  "dados_coletados": {
    "COLOR_PRIMARY": "#A83232",
    "SERVICES": []
  },
  "dados_pre_preenchidos": {
    "COMPANY_NAME": "Clínica X",
    "PHONE_NUMBER": "(11) 9999-9999"
  }
}
```

#### Regras de Auto-Save
- O draft é salvo **a cada campo preenchido ou alterado** (debounce de 500ms).
- O draft é **deletado** somente após a geração bem-sucedida do site.
- Drafts com mais de **7 dias sem atualização** são marcados como expirados (não deletados automaticamente).

#### Fluxo de Retomada
Ao acionar o sistema com `--url` + `--name` que já tenha um draft pendente:

```
⚠️  Sessão interrompida encontrada para "cliente-x" (salva há 2h)
    ▶️  Retomar do passo 2 / 4 (Horários)
    🔄  Recómeçar do início (descarta o draft)
    🗑️  Cancelar
```

> [!IMPORTANT]
> O operador **nunca perde dados** silenciosamente. Qualquer descarte de draft requer confirmação explícita.

---

## 6. Motor de População (Populate Engine)

Esta é a peça central do sistema. Responsável por traduzir os dados (do JSON ou do Wizard) nas constantes do `Index.tsx` e nos tokens de design do projeto clonado.

### 6.1 Mapeamento JSON → Template

| Constante no Template | Campo no JSON SiteExtractor | Fallback (Wizard) |
|---|---|---|
| `COMPANY_NAME` | `metadata.title` (parseado) | Passo 1 |
| `PHONE_NUMBER` | `metadata.contacts.phones[0]` | Passo 2 |
| `PHONE_HREF` | Formatação de `phones[0]` | Automático |
| `EMAIL` | `metadata.contacts.emails[0]` | Passo 2 |
| `WHATSAPP_URL` | `wa.me/ + metadata.contacts.whatsapp` | Passo 2 |
| `ADDRESS` | `structured_data.address.streetAddress` | Passo 2 |
| `BUSINESS_HOURS` | `structured_data.openingHoursSpecification` → fn. de formatação | Passo 3 |
| `INSTAGRAM_URL` | `contacts.social` filtrado por `platform: 'instagram'` | Passo 2 |

### 6.2 Mapeamento de Cores (HEX → HSL)

O template usa variáveis HSL. O script precisa de uma função `hexToHSL()` para converter:

```
JSON:     "brand_colors": { "primary": "#D2962D" }
Output:   --primary: 38 65% 50%;   (no index.css)
```

Os arquivos a modificar são `src/index.css` e `tailwind.config.js`. Esta é a **modificação de mais alto risco** das três etapas pois afeta todo o design system.

### 6.3 Download e Organização de Imagens

As imagens vêm como URLs remotas no JSON. O script deve:

1. Baixar cada URL da lista `metadata.images[]`.
2. Categorizar por tipo (hero, sobre, serviço) com base na posição no array ou no `alt` text.
3. Salvar em `public/assets/` do projeto clonado com nomes semânticos: `hero.jpg`, `about.jpg`, `service-1.jpg`.
4. Atualizar as referências no `Index.tsx` para os caminhos locais.

> [!CAUTION]
> Imagens de terceiros podem ter direitos autorais. O sistema deve exibir um **aviso explícito** ao operador de que as imagens foram obtidas do site original e precisam de validação legal de uso.

### 6.4 Extração de Conteúdo Editorial (Campo `markdown`)

O campo `markdown` do JSON contém o conteúdo textual do site original. Um parser simples pode extrair:
- **Texto do Hero:** Primeiro `<h1>` + parágrafo seguinte.
- **Texto "Sobre":** Bloco após `<h2>` com "Sobre" ou equivalente.
- **Serviços:** Blocos `<h3>` sob a seção de serviços.

> [!NOTE]
> Esta extração é de **melhor esforço** (best-effort). Se o parser falhar, o campo correspondente no Wizard é pré-preenchido com o melhor esforço e o operador pode corrigir.

---

## 7. Registro de Clientes (`_registro.json`)

Cada site gerado é registrado para rastreabilidade:

```json
{
  "clientes": [
    {
      "id": "cliente-a",
      "nome": "Clínica A",
      "url_origem": "https://clinica-a.com.br",
      "score_extracao": 97,
      "gerado_em": "2026-02-21T19:00:00",
      "modo_geracao": "automatico",
      "status": "em_revisao"
    }
  ]
}
```

---

## 8. Interface de Trigger

Duas formas de acionar o sistema:

### 8.1 CLI (Primária — para Rogério)
```bash
node .tool/clone.js --url "https://site-do-cliente.com.br" --name "meu-cliente"
node .tool/clone.js --url "..." --name "..." --dry-run    # Preview sem criar arquivos
node .tool/clone.js --list-drafts                          # Lista sessões pendentes
```

**Output do `--list-drafts`:**
```
Sessões interrompidas:
  cliente-x    passo 2/4  atualizado há 2h
  cliente-y    passo 1/3  atualizado há 5 dias  [EXPIRADO]

Use --resume "cliente-x" para retomar.
```

### 8.2 Ferramenta Flutuante no Template (Secundária — para Operador)
- Visível **apenas em modo de desenvolvimento** (`npm run dev`).
- Botão fixo no canto da tela, estilo "Dev Tool", discreto.
- Abre um modal com o formulário de entrada da URL e nome.
- Ao confirmar, chama o backend local (Vite plugin ou Express local) que executa o script de clonagem.

> [!WARNING]
> A ferramenta flutuante **não deve aparecer no build de produção**. Deve ser condicional a `import.meta.env.DEV`.

---

## 9. Requisitos Não-Funcionais

| Requisito | Especificação |
|---|---|
| **Performance** | Fluxo automático (score ≥ 70) concluído em < 60 segundos |
| **Idempotência** | Rodar o script duas vezes com o mesmo `--name` deve perguntar antes de sobrescrever |
| **Rollback** | Se o script falhar no meio, a pasta parcialmente criada deve ser deletada automaticamente |
| **Isolamento** | O template original nunca é modificado pelo processo de clonagem |
| **Auditabilidade** | Cada geração salva um log em `clientes/nome-do-cliente/.generation-log.json` |

---

## 10. Fora de Escopo (v1.0)

- Deploy automatizado (CI/CD, push para Cloudflare Pages).
- Múltiplos templates simultâneos.
- Interface de admin web para gerenciar clientes.
- Integração com LLM para reescrever copywriting.
- Qualquer automação do `SiteExtractor` em si (ele é tratado como caixa-preta).

---

## 11. Caso de Uso: Score = 20 (Fluxo Completo)

### Cenário
O operador recebe um novo cliente: **Advocacia Mendes**, cujo site atual é uma página estática muito simples, sem metadados, sem schema.org e sem contatos estruturados.

---

### Passo 1 — Trigger
```bash
node .tool/clone.js --url "https://advocaciamendes.com.br" --name "advocacia-mendes"
```

---

### Passo 2 — Chamada à API SiteExtractor
O sistema chama a API. Após ~10 segundos, retorna:
```json
{ "completeness_score": 20, "metadata": { "title": "Advocacia Mendes" } }
```
O JSON só trouxe o título. Todos os outros 14 campos do Manifesto estão ausentes.

---

### Passo 3 — Motor de Diagnóstico
O motor roda o field-by-field check e produz:
```
SCORE: 20/100  — ABAIXO DO LIMIAR (70)

Pré-preenchido (1):
  ✅ COMPANY_NAME = "Advocacia Mendes"

Ausentes obrigatórios (4):
  🔴 COLOR_PRIMARY   [Identidade]
  🔴 PHONE_NUMBER    [Contato]
  🔴 WHATSAPP_URL    [Contato]
  🔴 SERVICES[]      [Conteúdo]

Ausentes recomendados (9):
  🟡 TAGLINE, COLOR_SECONDARY, EMAIL, ADDRESS,
     INSTAGRAM_URL, BUSINESS_HOURS, HERO_TEXT,
     ABOUT_TEXT, HERO_IMAGE

Ignorados (1):
  🟢 ABOUT_IMAGE

Draft criado: .tool/_drafts/advocacia-mendes-draft.json
```

---

### Passo 4 — Wizard Dinâmico é Construído
O motor agrupa os campos ausentes por `grupo` e **gera 5 passos**:

| # | Grupo | Campos Ausentes | Campos Preenchidos |
|---|---|---|---|
| 1 | Identidade | 🔴 Cor Primária · 🟡 Tagline · 🟡 Cor Secundária | ✅ Nome (editável) |
| 2 | Contato | 🔴 Telefone · 🔴 WhatsApp · 🟡 Email · 🟡 Instagram · 🟡 Endereço | — |
| 3 | Horários | 🟡 Horário de Atendimento | — |
| 4 | Conteúdo | 🔴 Serviços[] · 🟡 Texto Hero · 🟡 Texto Sobre | — |
| 5 | Imagens | 🟡 Imagem Hero | — |
| 6 | Confirmação | Preview completo | — |

---

### Passo 5 — Operador Preenche o Wizard
O operador abre a ferramenta e é guiado pelos 6 passos. No meio do passo 3, precisa interromper.

**O auto-save entra em ação:** o draft registra `passo_atual: 3` com todos os dados inseridos até aqui.

---

### Passo 6 — Retomada no Dia Seguinte
```bash
node .tool/clone.js --resume "advocacia-mendes"
```
```
⚠️ Sessão interrompida encontrada (salva há 14h)
   ▶️ Retomar do passo 3 / 6 (Horários)
```
O operador retoma exatamente onde parou. Preenche Horários, Conteúdo e Imagens.

---

### Passo 7 — Confirmação (Passo 6 do Wizard)
O sistema exibe um **preview completo** com todos os dados:
```
Nome:      Advocacia Mendes
Telefone:  (11) 3344-5566
WhatsApp:  wa.me/5511933445566
Cor:       #1A3A5C  (Azul Marinho)
Serviços:  Direito Trabalhista, Direito Cível, Inventariços
...

[ Confirmar e Gerar ] [ Voltar ]
```

---

### Passo 8 — Geração do Site
Após confirmação:
1. O sistema **mescla** `pre_filled` + `dados_coletados` no Wizard em um objeto unificado.
2. **Clona** `template/` → `clientes/advocacia-mendes/`.
3. **Baixa** a imagem hero informada no Wizard para `public/assets/hero.jpg`.
4. **Converte** `#1A3A5C` → `hsl(212, 56%, 23%)` e injeta no `index.css`.
5. **Popula** as constantes do `Index.tsx` com todos os dados.
6. **Registra** em `_registro.json` com `modo_geracao: "wizard"` e `score_extracao: 20`.
7. **Deleta** o draft `advocacia-mendes-draft.json`.
8. `✅ Site criado em clientes/advocacia-mendes/  —  abrir no VS Code? [S/n]`

---

### Resultado Final
O produtor abre o VS Code na pasta `clientes/advocacia-mendes/`, faz os ajustes manuais finos (ajuste de textos, imagens adicionais) e executa o deploy normalmente.

> [!NOTE]
> O fluxo completo com score=20, interrupção e retomada durou ~15 minutos de trabalho efetivo do operador, contra ~3h do fluxo manual tradicional.
