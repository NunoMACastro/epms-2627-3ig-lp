![Cabeçalho](../../../imagens/cabecalho.png)

# Fechado na escola, no fim do passo 8

Este é o jogo Fechado na escola como fica no fim do passo 8, o [laboratório do tema 07 Integração React e formulários](../../../01-acesso-a-dados/laboratorios/07-integracao-react-e-formularios-laboratorio.md). O jogo ganha o editor das cenas, uma página em React na pasta `editor`. O editor mostra a lista das cenas página a página e cria cenas com um formulário verificado no browser e na API. O servidor dá licença ao editor com o CORS. É usado no tema [07 Integração React e formulários](../../../01-acesso-a-dados/07-integracao-react-e-formularios.md).

Parte do [passo 7](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/exemplos/aplicacoes-em-browser/fechado-na-escola-passo-07/README.md), feito em Sistemas de Informação, e é o ponto de partida do passo 9, também em Sistemas de Informação. Se faltaste ao passo 8, ou se o teu projeto não arranca, copia esta pasta e continua daqui.

## O que está nesta pasta

- `src/server.js`: o arranque do jogo, agora com o middleware do CORS, que dá licença à origem do editor, `http://localhost:5173`.
- `src/`, `views/`, `public/estilos.css` e `contrato-da-api.md`: o resto do jogo, a API e as páginas, com o aspeto da folha de caderno, como no passo 7.
- `package.json` e `package-lock.json`: o projeto do jogo, com as versões exatas dos pacotes.
- `.env.example` e `.gitignore`: a configuração sem segredos, já com a base de teste e a linha do segredo da sessão, e o que o Git ignora.
- `editor/`: o editor das cenas, criado com o Vite, com o seu `package.json` e o seu `package-lock.json`. Os pacotes instalam-se com o `npm install`, na pasta `editor`.
- `editor/src/api.js`: o cliente da API, o único ficheiro do editor que faz pedidos.
- `editor/src/componentes/ListaDeCenas.jsx`: a lista das cenas, uma página de cada vez, com os estados a carregar, erro e vazia.
- `editor/src/componentes/FormularioDeCena.jsx`: o formulário de uma cena nova, com a verificação dos campos no browser e uma ajuda por baixo do código, como na página "Nova cena".
- `editor/src/App.jsx`: a página do editor, que junta a lista e o formulário.
- `editor/src/main.jsx`, `editor/index.html`, `editor/vite.config.js`, `editor/.oxlintrc.json`, `editor/.gitignore` e `editor/public/favicon.svg`: os ficheiros que o Vite criou; o `index.html` tem a língua e o título do editor.
- `editor/src/index.css`: o aspeto do editor, que vem pronto, com as cores e a letra das páginas do jogo.

## Como correr

Precisas do Node.js 22.12 ou mais recente, do teu cluster no Atlas e de internet. O jogo e o editor correm ao mesmo tempo, cada um no seu terminal. Copia esta pasta para fora do repositório e, num terminal dentro dela:

```bash
npm install
cp .env.example .env
```

No Windows, na linha de comandos clássica (cmd), o segundo comando é `copy .env.example .env`.

Abre o `.env` e escreve na linha `MONGODB_URI=` a cadeia de ligação do teu cluster, com a palavra-passe do utilizador da base de dados. Encontras a cadeia no Atlas como no passo 5 da [fase 2 do laboratório do passo 1](../../../01-acesso-a-dados/laboratorios/03-arquitetura-e-setup-node-laboratorio.md#fase-2-o-segredo-fica-só-no-servidor). A linha `DB_NAME=` já diz `fechado-na-escola-teste`. Na linha `SESSION_SECRET=`, escreve um texto longo e aleatório, que este comando te dá:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Depois, reconstrói a base de teste e liga o jogo:

```bash
npm run seed
npm run dev
```

O que deves ver: o seed escreve `Inseridas 11 cenas`, e o jogo escreve `Fechado na escola em http://localhost:3000`. Sem o segredo, escreve `Falta o SESSION_SECRET no ficheiro .env.` e não arranca. Este terminal fica com o jogo.

Abre outro terminal na mesma pasta. Entra na pasta do editor, instala os pacotes dele e liga-o:

```bash
cd editor
npm install
npm run dev
```

O que deves ver: o Vite escreve `Local:   http://localhost:5173/`. No browser, `http://localhost:5173` mostra o editor numa folha de caderno: "As cenas", com as cinco cenas da primeira página e `Página 1 de 3`, e o formulário "Nova cena". As páginas do jogo continuam em `http://localhost:3000/`. Para parar, Ctrl+C em cada terminal.

Se o Vite escrever outra porta, como a 5174, ou se alguma coisa falhar, os problemas mais comuns estão no fim do laboratório, em [Se alguma coisa falhar](../../../01-acesso-a-dados/laboratorios/07-integracao-react-e-formularios-laboratorio.md#se-alguma-coisa-falhar).

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` do jogo fixa o Express 5.3.0, o Mongoose 9.11.4, o EJS 7.0.1 e o `express-session` 1.19.0, como no passo 7. O editor foi criado com o `npm create vite@9.4.0`, e o `package-lock.json` dele fixa o React 19.3.1 e o Vite 8.4.0.

![Rodapé](../../../imagens/rodape.png)
