![Cabeçalho](../../../imagens/cabecalho.png)

# API do torneio, ponto de partida da ficha 04

A `torneio-api`, a API do torneio de futsal da escola, só com a rota de estado. É o ponto de partida da [ficha do tema API Express e contratos](../../../01-acesso-a-dados/exercicios/04-api-express-e-contratos-exercicios.md). Na ficha, a API ganha o contrato que falta e as camadas que o cumprem.

As equipas e os jogos estão em memória, num ficheiro de dados. Por isso, a API corre sem o Atlas.

## O que está nesta pasta

- `contrato-da-api.md`: o contrato, por acabar.
- `src/server.js`: o arranque da API, na porta 3004, com a rota de estado.
- `src/dados/torneio.dados.js`: as quatro equipas e os quatro jogos do torneio.
- `experimentar-service.js`: experimenta, sem servidor, o service que escreves no exercício 4.
- `pedidos.js`: faz à API os pedidos de um exercício e mostra as respostas.
- `exercicio-10.js`: o código com erros do exercício 10.
- `package.json` e `package-lock.json`: o projeto e as versões exatas dos pacotes.
- `.gitignore`: o que o Git ignora.

## Como correr

Precisas do Node.js 22 ou mais recente e de internet, só para instalar o Express.

1. Copia esta pasta para a tua pasta de trabalho, fora do repositório, e abre um terminal dentro dela.
2. Instala o Express e arranca a API:

   ```bash
   npm install
   npm run dev
   ```

   O que deves ver: `API do torneio em http://localhost:3004`. Este terminal fica com a API, que reinicia sozinha sempre que guardas um ficheiro da pasta `src` que ela já usa.

3. Abre outro terminal na mesma pasta, e faz os pedidos do exercício 5:

   ```bash
   node pedidos.js 5
   ```

   O que deves ver: o `/api/estado` responde 200, e o `/api/equipas` dá 404, com a página `Cannot GET /api/equipas` do Express, porque essa rota ainda não existe.

Para parar a API, Ctrl+C no primeiro terminal.

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o Express 5.3.0.

![Rodapé](../../../imagens/rodape.png)
