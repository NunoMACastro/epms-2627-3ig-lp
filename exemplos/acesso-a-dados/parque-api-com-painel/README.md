![Cabeçalho](../../../imagens/cabecalho.png)

# API do parque, com o painel em React

A API do parque do tema 06, com um painel em React ao lado, na pasta `painel`. O painel mostra as filas das atrações, página a página, com os estados a carregar, erro e vazia. Tem um formulário para criar uma atração, verificado no browser e na API, com o botão desligado enquanto se envia. A API deixa o painel ler as respostas com o CORS. É usada no tema [07 Integração React e formulários](../../../01-acesso-a-dados/07-integracao-react-e-formularios.md): tem o código do guia, com o exemplo guiado.

A versão anterior, só com a API, está em [parque-api-com-pesquisa](../parque-api-com-pesquisa/README.md).

## O que está nesta pasta

- `src/server.js`: o arranque da API, agora com o middleware do CORS, que dá licença à origem do painel, `http://localhost:5173`.
- `src/`, `contrato-da-api.md`, `package.json` e `package-lock.json`: o resto da API, igual à do tema 06, com o seed e os scripts de medir e de apagar uma categoria.
- `.env.example` e `.gitignore`: a configuração da API sem segredos, e o que o Git ignora.
- `painel/`: o painel, criado com o Vite, com o seu `package.json` e o seu `package-lock.json`. Os pacotes instalam-se com o `npm install`, na pasta `painel`.
- `painel/src/api.js`: o cliente da API, o único ficheiro do painel que faz pedidos.
- `painel/src/componentes/ListaDeAtracoes.jsx`: a lista das atrações, uma página de cada vez, com os botões "Anterior" e "Seguinte".
- `painel/src/componentes/FormularioDeAtracao.jsx`: o formulário de uma atração nova, com a verificação dos campos no browser.
- `painel/src/App.jsx`: a página do painel, que junta a lista e o formulário.
- `painel/src/main.jsx`, `painel/index.html`, `painel/vite.config.js`, `painel/.oxlintrc.json` e `painel/.gitignore`: os ficheiros que o Vite criou; o `index.html` tem a língua e o título do painel.
- `painel/src/index.css` e `painel/public/favicon.svg`: o aspeto do painel, que vem pronto.

## Como correr

Precisas do Node.js 22.12 ou mais recente e de internet. No Atlas, precisas do teu cluster, do utilizador da base de dados com a sua palavra-passe e de ter autorizado o endereço IP da rede onde estás. A API e o painel correm ao mesmo tempo, cada um no seu terminal.

1. Copia esta pasta para fora do repositório e abre um terminal dentro dela.
2. Instala os pacotes da API e cria o `.env` a partir do `.env.example`:

   ```bash
   npm install
   cp .env.example .env
   ```

   No Windows, na linha de comandos clássica (cmd), o segundo comando é `copy .env.example .env`.

3. No `.env`, põe na linha `MONGODB_URI=` a cadeia de ligação ao teu cluster, com a palavra-passe do utilizador da base de dados. Encontras a cadeia como na [fase 2 do laboratório do tema 03](../../../01-acesso-a-dados/laboratorios/03-arquitetura-e-setup-node-laboratorio.md#fase-2-o-segredo-fica-só-no-servidor). Deixa o `DB_NAME=parque-teste`.
4. Põe as oito atrações na base de teste, e arranca a API:

   ```bash
   npm run seed
   npm run dev
   ```

   O que deves ver: o seed escreve `Inseridas 8 atrações`, e a API escreve `API a correr em http://localhost:3000`. Este terminal fica com a API.

5. Abre outro terminal na mesma pasta. Entra na pasta do painel, instala os pacotes dele e arranca o Vite:

   ```bash
   cd painel
   npm install
   npm run dev
   ```

   O que deves ver: o Vite escreve `Local:   http://localhost:5173/`.

6. Abre `http://localhost:5173` no browser. O que deves ver: o título "O meu parque" e a página 1 de 2, com o Carrossel, a Roda gigante, o Comboio panorâmico e a Montanha-russa Vertigem. Por baixo, o formulário "Nova atração". As ações e o que cada uma mostra estão no passo 3 do [exemplo guiado do guia](../../../01-acesso-a-dados/07-integracao-react-e-formularios.md#exemplo-guiado-o-painel-do-parque). Para parar, Ctrl+C em cada terminal.

Se o Vite escrever outra porta, como a 5174, outro programa já tem a 5173, e a API não dá licença a essa origem: a lista mostra `Não foi possível falar com a API. Confirma que está ligada.`. Fecha o outro programa e arranca o Vite outra vez.

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. A API usa o Express 5.3.0 e o Mongoose 9.13.7, como no tema 06. O painel foi criado com o `npm create vite@9.4.0`, e o `package-lock.json` dele fixa o React 19.3.1 e o Vite 8.4.0.

![Rodapé](../../../imagens/rodape.png)
