![Cabeçalho](../../../imagens/cabecalho.png)

# API do clube, ponto de partida da ficha 06

A `clube-api`, a API do clube de videojogos da escola, com uma só rota: a lista dos dez jogos, toda de uma vez e com todos os campos. É o ponto de partida da [ficha do tema Queries e paginação](../../../01-acesso-a-dados/exercicios/06-queries-e-paginacao-exercicios.md), em que a lista passa a cumprir o contrato.

A base de dados é imitada. O modelo `Jogo` usa-se como um modelo do Mongoose, com o `find`, o `sort`, o `skip`, o `limit` e o `countDocuments`, mas os jogos estão em memória. Por isso, a API corre sem o Atlas. O código que escreveres no repository é o que escreverias com o Mongoose. A cada consulta, o terminal mostra quantos documentos saíram da base, e com que campos.

## O que está nesta pasta

- `src/server.js`: o arranque da API, na porta 3006.
- `src/rotas/jogos.rotas.js`, `src/controllers/jogos.controller.js`, `src/services/jogos.service.js` e `src/repositories/jogos.repository.js`: as quatro camadas, cada uma com uma função.
- `src/models/jogo.model.js`: o modelo `Jogo`, com os dez jogos do clube.
- `src/imitacao/modelo.js`: a parte do Mongoose que a ficha usa, imitada em memória. Não se muda.
- `exercicio-11.js`: o código com erros do exercício 11 da ficha.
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

   O que deves ver: `API do clube em http://localhost:3006`. A API reinicia sozinha sempre que guardas um ficheiro.

3. No browser, abre `http://localhost:3006/api/jogos`. O que deves ver: os dez jogos, cada um com o `_id`, o título, o género, os jogadores, se está disponível e as requisições. Para parar, Ctrl+C.

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o Express 5.3.0.

![Rodapé](../../../imagens/rodape.png)
