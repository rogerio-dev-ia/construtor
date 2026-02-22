# Visão Geral da Arquitetura: Base-v2-Static

Este template utiliza uma abordagem de **Site Estático de Alta Performance** com processamento híbrido. Ele combina a facilidade de desenvolvimento do React SPA com os benefícios de SEO e performance de um site estático puro.

## 🏗️ Pilares da Arquitetura

1.  **Vite + React (SWC)**: Core de desenvolvimento ultra-rápido com compilação otimizada.
2.  **Tailwind CSS (Design System)**: Estilização robusta baseada em tokens HSL, facilitando a criação de temas (Branding) em minutos.
3.  **Híbrido SPA/Static**:
    - No desenvolvimento: Funciona como um SPA (Single Page Application) fluido.
    - No build: O script `prerender.js` transforma as rotas dinâmicas em arquivos HTML estáticos contendo o DOM completo.

## 🚀 Fluxo de Publicação

1.  O desenvolvedor altera o código em `/src`.
2.  O comando `npm run build` é disparado.
3.  O Vite gera o build de produção em `/dist`.
4.  O Puppeteer abre o site gerado localmente, espera o carregamento total (networkidle) e salva o conteúdo final em `index.html`.
5.  O servidor (ex: Cloudflare Pages) entrega o HTML estático pronto, sem depender de execução de JavaScript no cliente para SEO.

---
*Este chassi foi desenvolvido para garantir notas 90+ no Google Lighthouse desde o primeiro dia.*
