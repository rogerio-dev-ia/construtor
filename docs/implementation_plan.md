# Template Base-v2-Static: Arquitetura de Alta Performance

Este template foi projetado para criar landing pages premium com foco em conversão e SEO. Ele utiliza a mesma infraestrutura validada no projeto Renoviweb, mas de forma genérica para fácil adaptação a qualquer nicho.

## Características Principais

- **Arquitetura**: Vite + React + TypeScript.
- **Design System**: Tailwind CSS com tokens HSL customizáveis e temas (light/dark charcoal).
- **SEO & Performance**: Pré-renderização via Puppeteer (`prerender.js`) garantindo DOM completo para indexação.
- **Acessibilidade**: Baseado em Radix UI.
- **Micro-animações**: Framer Motion integrado.

## Componentes Estruturais (Blueprint)

### 1. Configuração e Infraestrutura
- **`package.json`**: Dependências otimizadas (Puppeteer, Lucide, Framer Motion, Radix).
- **`prerender.js`**: Script de captura de DOM automatizado para o build.
- **`vite.config.ts`**: Configuração com aliases e otimização de server.

### 2. Design System (`src/index.css`)
- Variáveis CSS para Cores Primárias, Fundos e Tipografia.
- Camadas de utilitários para gradientes e animações.

### 3. Layout Expandido (`src/pages/Index.tsx`)
- **Hero Section**: Impacto inicial com CTA.
- **Features Section**: Destaques técnicos/benefícios.
- **Testimonials Section [NOVO]**: Grade de depoimentos com avatares (placeholders).
- **FAQ Section [NOVO]**: Acordeão para dúvidas frequentes.
- **Contact Section [REFINADO]**: Formulário na esquerda, informações e Mock do Google Maps na direita.
- **Footer**: Rodapé profissional estruturado.

## Próximos Passos (Execução)

1.  **Implementação de Depoimentos**: Adicionar grid responsivo com cards e imagens placeholder.
2.  **Implementação de FAQ**: Criar sistema de colapso (accordion) com animações suaves.
3.  **Implementação de Contato**: Adicionar layout de duas colunas (formulário + infos).

## 🚀 Plano de Implementação: Construtor (Automação)

O Construtor é composto pelo script `clone.js` e pelo `manifest.json`.

### Phase 1: Engine de CLI & Workflow
- **Objetivo**: Gerenciar argumentos e sessões.
- **Ferramentas**: `yargs` (CLI), `fs-extra` (filesystem).
- **Logica**:
    - Se `--list-drafts`, ler pasta `_drafts` e listar arquivos.
    - Se `--resume <slug>`, carregar o draft correspondente.
    - Se `--url` + `--name`, iniciar novo diagnóstico.

### Phase 2: Extração e Diagnóstico
- **Objetivo**: Obter dados e comparar com as necessidades do template.
- **Ferramentas**: `axios` (API), `manifest.json`.
- **Logica**:
    - Chamar API do SiteExtractor.
    - Mapear JSON retornado para os campos do `manifest.json`.
    - Calcular score de cobertura interna (diff entre campos obrigatórios vs presentes).
    - Se score < 70, disparar Wizard.

### Phase 3: Wizard Dinâmico
- **Objetivo**: Coletar dados ausentes de forma amigável.
- **Ferramentas**: `inquirer`.
- **Logica**:
    - Agrupar campos ausentes por grupo (`Identidade`, `Contato`, etc).
    - Gerar passos (prompts) dinamicamente.
    - Auto-save: gravar draft a cada resposta.

### Phase 4: Motor de População
- **Objetivo**: Transformar dados em um site funcional.
- **Logica**:
    - `Clonar`: Copiar `template/` para `clientes/<slug>` (excluindo node_modules).
    - `Imagens`: Baixar URLs do JSON para `public/assets/`.
    - `Cores`: Converter HEX para HSL e atualizar `index.css`.
    - `Injeção`: Reescrever constantes no topo de `Index.tsx`.

## Verificação de Sucesso
- [ ] Geração automática fluída com site de exemplo (score > 70).
- [ ] Wizard funcional e intuitivo para sites incompletos.
- [ ] Persistência robusta (testar crash no meio do wizard).
