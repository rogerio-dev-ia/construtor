import puppeteer from 'puppeteer';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, 'dist');

const PORT = 3001; // Porta diferente para evitar conflitos
const app = express();

app.use(express.static(distPath));

const server = app.listen(PORT, async () => {
    console.log(`[Static-v2] Servidor local na porta ${PORT} para pré-renderização...`);

    try {
        const browser = await puppeteer.launch({ headless: 'new' });
        const page = await browser.newPage();
        await page.setViewport({ width: 1440, height: 900 });

        // Defina aqui as rotas que deseja pré-renderizar
        const routes = ['/'];

        for (const route of routes) {
            console.log(`Renderizando rota: ${route}`);
            await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle0' });
            const html = await page.content();

            // Lógica para salvar o arquivo (ajusta conforme a rota se necessário)
            const fileName = route === '/' ? 'index.html' : `${route}/index.html`;
            const filePath = path.join(distPath, fileName);

            // Cria subpastas se necessário
            const folder = path.dirname(filePath);
            if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });

            fs.writeFileSync(filePath, html, 'utf8');
        }

        console.log('Pré-renderização concluída com sucesso!');
        await browser.close();
    } catch (err) {
        console.error('Erro na pré-renderização:', err);
    } finally {
        server.close();
    }
});
