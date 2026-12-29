![Cabeçalho](../../../imagens/cabecalho.png)

# API do parque, com a pesquisa

A API do parque de diversões com a lista das atrações uma página de cada vez. O parque é o de um jogo de construir parques, em que cada atração tem a fila, os lugares de uma volta e o preço. A lista aceita três filtros, a categoria, a fila máxima e as atrações sem fila, e mostra só o nome, a categoria e a fila de cada atração, por categoria. Recusa os valores que o contrato não aceita, e a categoria tem um índice na base. É usada no tema [06 Queries e paginação](../../../01-acesso-a-dados/06-queries-e-paginacao.md): tem o código do guia, com o exemplo guiado.

A versão anterior, com o CRUD e a lista inteira de uma vez, está em [parque-api-com-crud](../parque-api-com-crud/README.md).

## O que está nesta pasta

- `contrato-da-api.md`: o contrato, com os parâmetros da lista e a forma de uma página.
- `src/server.js`: o arranque, com o `express.json()`, a montagem das rotas, o middleware final e o middleware de erros, e a ligação à base antes de aceitar pedidos.
- `src/db/mongoose.js`: a ligação ao Atlas, com a cadeia de ligação lida do `.env`.
- `src/categorias.js`: as três categorias das atrações, que o modelo e o controller usam.
- `src/models/atracao.model.js`: o modelo das atrações, com as regras de cada campo e o índice na categoria.
- `src/repositories/atracoes.repository.js`: o acesso às atrações na base de dados, com o filtro construído no servidor, a projeção, a ordem e a página.
- `src/services/atracoes.service.js`: as regras do parque, e as contas da página: quantas atrações saltar e quantas páginas há.
- `src/controllers/atracoes.controller.js`: lê e verifica o pedido, com os parâmetros da lista convertidos para o seu tipo, chama o service e responde.
- `src/rotas/atracoes.rotas.js`: que pedido vai para que função do controller.
- `src/seed.js`: reconstrói a base de teste com as oito atrações, e só corre numa base cujo nome acabe em `-teste`.
- `src/apagar-categoria.js`: apaga as atrações de uma categoria da base de teste, mostrando antes o que vai apagar.
- `src/medir-consulta.js`: mostra quantas atrações a base lê para encontrar as de uma categoria.
- `package.json` e `package-lock.json`: o projeto e as versões exatas dos pacotes.
- `.env.example` e `.gitignore`: a configuração sem segredos, e o que o Git ignora.

## Como correr

Precisas do Node.js 22 ou mais recente e de internet. No Atlas, precisas do teu cluster, do utilizador da base de dados com a sua palavra-passe e de ter autorizado o endereço IP da rede onde estás.

1. Copia esta pasta para fora do repositório e abre um terminal dentro dela.
2. Instala o Express e o Mongoose, e cria o `.env` a partir do `.env.example`:

   ```bash
   npm install
   cp .env.example .env
   ```

   No Windows, na linha de comandos clássica (cmd), o segundo comando é `copy .env.example .env`.

3. No `.env`, põe na linha `MONGODB_URI=` a cadeia de ligação ao teu cluster, a que começa por `mongodb+srv://`, com a palavra-passe do utilizador da base de dados. Encontras a cadeia no Atlas como no passo 5 da [fase 2 do laboratório do tema 03](../../../01-acesso-a-dados/laboratorios/03-arquitetura-e-setup-node-laboratorio.md#fase-2-o-segredo-fica-só-no-servidor). Deixa o `DB_NAME=parque-teste`.
4. Põe as oito atrações na base de teste, e arranca a API:

   ```bash
   npm run seed
   npm run dev
   ```

   O que deves ver: o seed escreve `Ligada à base de dados parque-teste`, uma linha com as atrações apagadas e `Inseridas 8 atrações`. A API escreve outra vez a linha da base e, a seguir, `API a correr em http://localhost:3000`.

5. No browser, `http://localhost:3000/api/atracoes` mostra a primeira página: `"pagina":1`, `"total":8`, `"totalPaginas":2` e quatro atrações, o Carrossel, a Roda gigante, o Comboio panorâmico e a Montanha-russa Vertigem. `http://localhost:3000/api/atracoes?pagina=2` mostra as outras quatro. Os pedidos da lista, com o que cada um deve responder, estão no passo 4 do [exemplo guiado do guia](../../../01-acesso-a-dados/06-queries-e-paginacao.md#exemplo-guiado-a-lista-das-atrações-página-a-página). Para parar, Ctrl+C.

O script `src/medir-consulta.js` corre-se à parte, como o seed, com a categoria no fim do comando. Escreve quantas atrações a consulta devolveu e quantas a base leu para as encontrar:

```bash
node --env-file=.env src/medir-consulta.js Radical
```

O que deves ver: `Atrações devolvidas: 3` e `Atrações lidas pela base: 3`, porque o índice da categoria leva a base direita às três atrações radicais. O script `src/apagar-categoria.js` é o do tema 05, e corre-se da mesma maneira.

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o Express 5.3.0 e o Mongoose 9.13.7. Não há pacotes novos.

![Rodapé](../../../imagens/rodape.png)
