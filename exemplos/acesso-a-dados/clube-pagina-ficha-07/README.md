![Cabeçalho](../../../imagens/cabecalho.png)

# Página do clube, ponto de partida da ficha 07

A página "Jogos do clube", em React, por acabar, e a API com que ela fala. É o ponto de partida da [ficha do tema Integração React e formulários](../../../01-acesso-a-dados/exercicios/07-integracao-react-e-formularios-exercicios.md). Na ficha, a página passa a mostrar os jogos do clube de videojogos da escola e a criar jogos novos.

A API guarda os dados em memória, e por isso corre sem o Atlas. Quando a paras e a ligas outra vez, voltam os dez jogos do princípio. Demora meio segundo a responder, de propósito, para veres a página à espera. Escreve no terminal cada pedido que recebe, com o código da resposta.

## O que está nesta pasta

- `src/App.jsx`: a página, que junta a lista e o formulário.
- `src/api-clube.js`: o cliente da API, só com a função `pedir`.
- `src/componentes/ListaDeJogos.jsx`: a lista, que ainda só sabe desenhar jogos.
- `src/componentes/FormularioDeJogo.jsx`: o formulário, sem o título e sem enviar nada.
- `experimentar-criar.js`: corre a função do exercício 7 com dois jogos, sem a página.
- `experimentar-validacao.js`: corre a função do exercício 12 com dez formulários.
- `exercicio-11.html` e `src/exercicio-11/`: a página com erros do exercício 11.
- `api/servidor.js`: a API do clube, na porta 3006. Não se muda.
- `src/index.css` e `public/favicon.svg`: o aspeto da página, que vem pronto.
- `index.html`, `src/main.jsx` e `vite.config.js`: o arranque da página, na porta 5173.
- `package.json` e `package-lock.json`: o projeto e as versões exatas dos pacotes.
- `.gitignore`: o que o Git ignora.

## Como correr

Precisas do Node.js 22.12 ou mais recente e de internet, só para instalar os pacotes.

1. Copia esta pasta para a tua pasta de trabalho, fora do repositório, e abre um terminal dentro dela.
2. Instala os pacotes e arranca a API:

   ```bash
   npm install
   npm run api
   ```

   O que deves ver: `API do clube em http://localhost:3006`. Este terminal fica com a API.

3. Abre outro terminal na mesma pasta e arranca a página:

   ```bash
   npm run dev
   ```

   O que deves ver: o Vite escreve `Local:   http://localhost:5173/`.

4. Abre `http://localhost:5173` no browser. O que deves ver: uma página em branco. Na consola, a vermelho, uma mensagem que acaba em `does not provide an export named 'listarJogos'`: o `api-clube.js` ainda não tem essa função. É o exercício 3 que a escreve.

Para parar, Ctrl+C em cada terminal. Se o Vite disser que a porta 5173 está ocupada, ou escrever `Found another Vite dev process for this project`, já há um Vite ligado noutro terminal. Fecha-o e tenta outra vez: a API só dá licença a essa origem.

A API tem mais duas maneiras de correr, que a ficha usa: `npm run api:vazia`, sem jogos nem sugestões, e `npm run api:trocada`, em que a página 2 da lista demora dois segundos.

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o React 19.3.1 e o Vite 8.4.6.

![Rodapé](../../../imagens/rodape.png)
