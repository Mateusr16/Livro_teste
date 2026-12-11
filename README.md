# Cordel de Armar

Livro pop-up de cordel em 3D. Quatro assombros do folclore brasileiro (Saci, Iara, Curupira e Boitatá) se armam em papel dobrado, no estilo da xilogravura.

## Como abrir
Dê dois cliques em `index.html`. Funciona sem internet e sem servidor (Chrome, Edge ou Firefox atualizados).

## Como mexer
- Virar a folha: setas do teclado, roda do mouse, botões, ou arrastar a página com o mouse ou o dedo
- Ir direto a uma história: clicar num folheto do varal
- Acordar o bicho: clicar nele ou no botão da história
- Música: botão "Tocar a viola"

## Arquivos
- `index.html`, `estilo.css`, `app.js`, `fontes/`: o site pronto (para publicar, basta enviar estes)
- `src/xilo.js`: entinta e recorta o papel; `src/gravuras.js`: todos os desenhos
- `src/livro.js`: geometria das dobras; `src/cenas.js`: animação das histórias
- `src/som.js`: viola, zabumba e triângulo sintetizados; `src/main.js`: câmera, navegação e cores

## Como alterar
Precisa do Node instalado. Na pasta do projeto: `npm install` uma vez, depois `npm run build` a cada mudança em `src/`.

## Créditos
three.js (MIT), fontes Londrina Solid e Besley (SIL Open Font License).
