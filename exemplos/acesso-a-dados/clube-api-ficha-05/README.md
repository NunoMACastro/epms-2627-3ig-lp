![Cabeçalho](../../../imagens/cabecalho.png)

# API do clube, ponto de partida da ficha 05

A `clube-api`, a API do clube de videojogos da escola, com uma só rota: a lista dos seis jogos. É o ponto de partida da [ficha do tema Ligação segura, CRUD e regras de domínio](../../../01-acesso-a-dados/exercicios/05-ligacao-segura-crud-e-regras-de-dominio-exercicios.md). Na ficha, a API passa a criar, alterar e apagar jogos, com as regras do clube.

O Mongoose é o verdadeiro, com os schemas, as regras e os erros dele. A base de dados é imitada: os jogos estão em memória, e por isso a API corre sem o Atlas. O código que escreveres é o mesmo que escreverias com uma base no Atlas. O terminal mostra cada operação que chega à base. Quando a API reinicia, a base volta aos seis jogos do princípio. Não imita os índices: um `unique: true` no schema não recusa nada.

## O que está nesta pasta

- `src/server.js`: o arranque da API, na porta 3005, com o middleware final e o middleware de erros.
- `src/rotas/jogos.rotas.js`, `src/controllers/jogos.controller.js`, `src/services/jogos.service.js` e `src/repositories/jogos.repository.js`: as quatro camadas, cada uma com uma função.
- `src/models/jogo.model.js`: o modelo dos jogos, só com o tipo de cada campo.
- `src/db/mongoose.js`: a ligação do Mongoose à base imitada.
- `src/imitacao/base.js` e `src/imitacao/dados.js`: a base em memória e os seis jogos. Não se mudam.
- `pedidos.js`: faz à API os pedidos de um exercício e mostra as respostas.
- `experimentar-campos.js` e `experimentar-schema.js`: experimentam o que escreves nos exercícios 5 e 6.
- `exercicio-11.js`: o código com erros do exercício 11.
- `package.json` e `package-lock.json`: o projeto e as versões exatas dos pacotes.
- `.gitignore`: o que o Git ignora.

## Como correr

Precisas do Node.js 22 ou mais recente e de internet, só para instalar os pacotes.

1. Copia esta pasta para a tua pasta de trabalho, fora do repositório, e abre um terminal dentro dela.
2. Instala o Express e o Mongoose, e arranca a API:

   ```bash
   npm install
   npm run dev
   ```

   O que deves ver: `Ligada à base de dados clube-teste, imitada em memória` e `API do clube em http://localhost:3005`. Este terminal fica com a API, que reinicia sozinha sempre que guardas um ficheiro da pasta `src`.

3. Abre outro terminal na mesma pasta, e faz os pedidos do exercício 4:

   ```bash
   node pedidos.js 4
   ```

   O que deves ver: cinco pedidos, todos com `404 {"erro":"Rota não encontrada"}`, porque a rota ainda não existe. É o exercício 4 que a escreve.

Para parar a API, Ctrl+C no primeiro terminal.

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o Express 5.3.0 e o Mongoose 9.13.7.

![Rodapé](../../../imagens/rodape.png)
