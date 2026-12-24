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
- **PNG em todos os 10 cards**: botão discreto com ícone e “PNG” nos primeiros nove; botão verde destacado no resumo final. Exporta apenas o card, sem navegação ou controles, com números finais mesmo durante animações. Largura de 1080 px; formato vertical 9:16 (a altura se expande se necessário para não cortar conteúdo). O resumo também oferece formato quadrado 1:1.
- **Quatro idiomas**: português, inglês, chinês simplificado e japonês. O seletor está disponível na entrada e na retrospectiva; traduz interface, meses, datas, perfis, avisos e PNGs sem reimportar os dados. A preferência de idioma fica salva no navegador. Títulos de filmes e nomes do perfil são preservados como exportados.
- **Navegação**: clique nas setas laterais, teclas `←` / `→` / `Espaço`, modo **Auto** e visualização em **Grade**. Abra qualquer card da grade para baixá-lo.
- **Modo Demonstração**: permite explorar a retrospectiva antes de enviar seu arquivo.

## Como exportar seus dados do Letterboxd

1. No Letterboxd, acesse **Settings → Data → Export Your Data**.
2. Baixe o arquivo `letterboxd-*.zip`.

## Como o histórico é interpretado

- `diary.csv` é a fonte principal: usa **Watched Date**, preserva sessões repetidas e as notas de cada sessão. Uma nota vazia não é substituída pela avaliação atual do filme.
- `profile.csv`, `ratings.csv`, `watched.csv`, `reviews.csv` e `likes/films.csv` complementam o diário quando disponíveis. Importe o ZIP ou a pasta inteira para incluir as curtidas da subpasta `likes`.
- Reviews com vírgulas, aspas e várias linhas são aceitas. Cada review é vinculada a no máximo uma sessão por URL ou filme/data, evitando multiplicar a contagem nos rewatches.
- Sem diário, aceita `ratings.csv` ou `watched.csv`, mas mostra um aviso: `Date` representa atividade na conta, **não necessariamente o dia em que o filme foi visto**. Um diário presente, porém vazio ou inválido, não é substituído silenciosamente.
- Datas ausentes ou impossíveis são ignoradas com aviso, nunca inventadas. Notas devem ser de 0,5 a 5 em passos de meia estrela. Arquivos malformados ou exports misturados geram mensagens explicativas.
- Se o ano escolhido não tiver registros, abre o ano mais recente disponível e avisa. Os demais anos do histórico ficam disponíveis no seletor superior.
- Nenhum login, cookie ou API privada é necessário. Não há envio de dados nem carregamento de fontes externas. Apenas o idioma é persistido; o histórico permanece em memória e precisa ser reimportado após recarregar a página.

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
- `npm test` — regressões de importação, estatísticas, traduções e nomes dos PNGs (`node:test`)

## Verificação no navegador

1. Abra o modo demonstração e percorra os dez cards. Verifique o botão discreto nos nove primeiros e o botão verde no resumo.
2. Baixe cada card, incluindo o resumo nos formatos 9:16 e 1:1. As imagens não devem conter controles nem números intermediários da animação.
3. Alterne os quatro idiomas, confira as estatísticas e gere PNGs com chinês e japonês. Recarregue e confirme que o idioma foi mantido.
4. Importe um ZIP oficial ou CSVs de teste com duas sessões do mesmo filme e apenas uma review. Verifique duas sessões, um filme único e uma review; alterne os anos.
5. Experimente ZIP inválido, datas impossíveis e um `ratings.csv` isolado. Confira os erros e avisos traduzidos.
6. Verifique a navegação e os downloads em uma largura de 375 px.
