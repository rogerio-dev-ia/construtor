# Guia de Customização e Branding

Este template é um "chassi em branco" premium. Siga os passos abaixo para adaptá-lo ao seu novo projeto.

## 🎨 Cores e Identidade Visual

Toda a paleta de cores é controlada por variáveis HSL no arquivo `src/index.css`.

- **Acrescentar Cor da Marca**: Localize `--primary` e altere os valores HSL.
- **Dark Mode**: As variáveis dentro da classe `.dark` definem o comportamento do tema escuro.

## 🖋️ Fontes e Tipografia

Para trocar as fontes:
1.  Importe a nova fonte no `@import` do `src/index.css`.
2.  Atualize as variáveis `--font-heading` e `--font-body`.

## ⚙️ Configurações de SEO

1.  **Meta Tags**: Edite o arquivo `index.html` na raiz do template.
2.  **Sitemap**: Adicione um gerador de sitemap no comando de build ou manualmente na pasta `public`.

## 🛠️ Adicionando Novas Rotas

Se você adicionar uma página (ex: `/contato`):
1.  Crie o componente em `src/pages`.
2.  Adicione a rota no `src/App.tsx`.
3.  **Importante**: Para que a nova página seja pré-renderizada, adicione o caminho no array `routes` dentro do arquivo `prerender.js`.

---
> [!TIP]
> Use componentes do Radix UI ou Shadcn para manter a acessibilidade e o padrão premium do design.
