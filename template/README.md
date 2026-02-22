# Template Base-v2-Static

Chassi técnico de alta performance para landing pages premium, extraído da arquitetura da **Renoviweb**.

## 🚀 Como usar este template

1. **Instalação**:
   ```bash
   npm install
   ```

2. **Desenvolvimento**:
   ```bash
   npm run dev
   ```

3. **Build com Pré-renderização (SEO)**:
   Este é o diferencial deste template. O comando de build gera o HTML estático completo injetando o DOM processado.
   ```bash
   npm run build
   ```

## 🛠️ O que está incluído?

- **Vite + React (SWC)**: Otimização máxima no build.
- **Tailwind CSS**: Com tokens HSL preparados para Dark Mode.
- **Puppeteer (prerender.js)**: Script que "abre" o site após o build, extrai o HTML final e salva no `dist/index.html`.
- **Framer Motion**: Suporte nativo para animações.
- **Lucide Icons**: Pacote de ícones leve e moderno.

## 🎨 Customização

- **Cores**: Edite as variáveis no arquivo `src/index.css` dentro do bloco `:root`.
- **Conteúdo**: Altere as seções no arquivo `src/pages/Index.tsx`.
- **SEO**: Ajuste o `index.html` na raiz e as meta-tags.

---
*Desenvolvido como um padrão de excelência para sites estáticos modernos.*
