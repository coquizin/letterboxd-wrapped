# LetterWrapped

Retrospectiva anual estilo Spotify Wrapped para os dados exportados do **Letterboxd** — 100% local, privada e sem necessidade de API externa.

## Funcionalidades

- **Importação flexível no navegador (`jszip`)**:
  - Arraste e solte o arquivo `letterboxd-*.zip` exportado do Letterboxd.
  - Selecione uma pasta já descompactada (ex.: `~/Downloads/letterboxd-seuusuario-YYYY-...`).
  - Importe arquivos `.csv` individuais (`diary.csv`, `ratings.csv`, `watched.csv`).
- **Seletor de ano automático**: detecta os anos presentes no export e permite alternar direto na barra superior.
- **10 slides estilo Stories**:
  1. Abertura personalizada
  2. Volume do ano (sessões, filmes únicos, horas/dias estimados, média semanal, reviews)
  3. Mês mais ativo e dia mais intenso
  4. Top filmes avaliados
  5. Nota média, perfil crítico e distribuição de `0.5★` a `5★`
  6. Viagem pelas décadas, filme mais antigo e mais recente
  7. Rewatches, likes e reviews
  8. Calendário heatmap anual, maior sequência consecutiva e dia da semana favorito
  9. Persona cinéfila
  10. **Card Resumo exportável em PNG** (`Stories 9:16` e `Feed 1:1`)
- **Navegação**: clique nas setas laterais, teclas `←` / `→` / `Espaço`, modo **Auto** e visualização em **Grade**.
- **Modo Demonstração**: permite explorar a retrospectiva antes de enviar seu arquivo.

## Como exportar seus dados do Letterboxd

1. No Letterboxd, acesse **Settings → Data → Export Your Data**.
2. Baixe o arquivo `letterboxd-*.zip`.

## Como rodar no seu computador (ex.: `~/Documents/GitHub/letterboxd-wrapped`)

```bash
# 1. Mova ou clone o projeto para ~/Documents/GitHub/letterboxd-wrapped
cd ~/Documents/GitHub/letterboxd-wrapped

# 2. Instale as dependências
npm install

# 3. Inicie o app
npm run dev
```

Abra `http://localhost:5173` no navegador e arraste seu arquivo `.zip` ou selecione a pasta extraída de `~/Downloads`.

## Scripts

- `npm run dev` — servidor de desenvolvimento Vite
- `npm run build` — build de produção em `dist/`
- `npm run preview` — pré-visualização do build
- `npm run lint` — verificação de código com `oxlint`
