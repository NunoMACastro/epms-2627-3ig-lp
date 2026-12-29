![Cabeçalho](../../../imagens/cabecalho.png)

# API do parque, com o CRUD

A API do parque de diversões a criar, ler, alterar e apagar as atrações numa base de teste do MongoDB Atlas, com o Mongoose. O parque é o de um jogo de construir parques, em que cada atração tem a fila, os lugares de uma volta e o preço. A API recusa os campos que não estão na lista fechada e os valores que não cumprem as regras do schema. Também não apaga uma atração que ainda tem gente na fila. É usada em dois temas. Tem o código do guia [05 Ligação segura, CRUD e regras de domínio](../../../01-acesso-a-dados/05-ligacao-segura-crud-e-regras-de-dominio.md), sem a volta do exemplo guiado. É também o ponto de partida do guia [06 Queries e paginação](../../../01-acesso-a-dados/06-queries-e-paginacao.md).

## O que está nesta pasta

- `contrato-da-api.md`: o contrato, com os sete pedidos e as regras de cada campo de uma atração.
- `src/server.js`: o arranque, com o `express.json()`, a montagem das rotas, o middleware final e o middleware de erros, e a ligação à base antes de aceitar pedidos.
- `src/db/mongoose.js`: a ligação ao Atlas, com a cadeia de ligação lida do `.env`.
- `src/models/atracao.model.js`: o modelo das atrações, com as regras de cada campo.
- `src/repositories/atracoes.repository.js`: o acesso às atrações na base de dados.
- `src/services/atracoes.service.js`: as regras do parque, incluindo a de só apagar uma atração com a fila vazia.
- `src/controllers/atracoes.controller.js`: lê e verifica o pedido, com a lista fechada dos campos e a forma do `_id`, chama o service e responde.
- `src/rotas/atracoes.rotas.js`: que pedido vai para que função do controller.
- `src/seed.js`: reconstrói a base de teste com as oito atrações, e só corre numa base cujo nome acabe em `-teste`.
- `src/apagar-categoria.js`: apaga as atrações de uma categoria da base de teste, mostrando antes o que vai apagar.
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

5. No browser, `http://localhost:3000/api/atracoes` mostra as oito atrações do seed, cada uma com o `_id` que o MongoDB lhe deu. Os pedidos `POST`, `PATCH` e `DELETE` fazem-se na consola das ferramentas de programador, numa página da API, como `/api/estado`. Usa a função `pedir`, que está no guia do tema 05 em [O corpo do pedido chega em `req.body`](../../../01-acesso-a-dados/05-ligacao-segura-crud-e-regras-de-dominio.md#o-corpo-do-pedido-chega-em-reqbody). O `contrato-da-api.md` diz o que cada pedido deve responder. Depois das experiências, o `npm run seed` põe a base como estava no início. Para parar, Ctrl+C.

O script `src/apagar-categoria.js` corre-se à parte, como o seed, com a categoria no fim do comando. Sem o `--apagar`, só mostra as atrações que o filtro escolhe; com ele, apaga-as:

```bash
node --env-file=.env src/apagar-categoria.js Terror
node --env-file=.env src/apagar-categoria.js Terror --apagar
```

Depois de apagares, o `npm run seed` repõe as atrações.

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o Express 5.3.0 e o Mongoose 9.13.7.

![Rodapé](../../../imagens/rodape.png)
