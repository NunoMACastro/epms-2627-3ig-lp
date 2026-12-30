![Cabeçalho](../../imagens/cabecalho.png)

# Laboratório: Queries e paginação

## O que vais construir

Vais fazer o passo 6 de Fechado na escola: a lista das cenas da API passa a chegar uma página de cada vez. Tem dois filtros e uma ordem que não repete cenas. No fim, medes o trabalho da base antes e depois de um índice.

```text
fechado-na-escola/
├── contrato-da-api.md                 a lista ganha parâmetros e páginas
├── package.json                       ganha o script medir
├── views/                             não muda
└── src/
    ├── medir-procura.js               novo: mede o trabalho da base
    ├── models/
    │   └── cena.model.js              o código ganha um índice único
    ├── repositories/
    │   └── cenas.repository.js        constrói o filtro, escolhe os campos, ordena e pagina
    ├── services/
    │   └── cenas.service.js           faz as contas da página
    ├── controllers/
    │   └── cenas.controller.js        lê os parâmetros da lista, cada um no seu tipo
    └── (o resto)                      não muda
```

1. [Fase 1: O contrato diz como se pede uma página](#fase-1-o-contrato-diz-como-se-pede-uma-página)
2. [Fase 2: O servidor constrói o filtro](#fase-2-o-servidor-constrói-o-filtro)
3. [Fase 3: A lista leva só os campos que usa](#fase-3-a-lista-leva-só-os-campos-que-usa)
4. [Fase 4: Uma página salta e limita](#fase-4-uma-página-salta-e-limita)
5. [Fase 5: A ordenação precisa de um desempate](#fase-5-a-ordenação-precisa-de-um-desempate)
6. [Fase 6: Um índice poupa trabalho à base](#fase-6-um-índice-poupa-trabalho-à-base)
7. [Fase 7: Cada linha do contrato verifica-se com um pedido](#fase-7-cada-linha-do-contrato-verifica-se-com-um-pedido)
8. [Fase 8: Um commit guarda uma fotografia do projeto](#fase-8-um-commit-guarda-uma-fotografia-do-projeto)

## O que precisas

- O projeto do passo 5, com o seu commit. Se não o tiveres, copia a pasta `fechado-na-escola-passo-05` dos exemplos de Sistemas de Informação ([no GitHub](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/exemplos/aplicacoes-em-browser/fechado-na-escola-passo-05/README.md)) para a tua pasta de trabalho, sem o `README.md`. Faz nela o "Como correr" até ao `.env`, sem ligar o jogo. Depois guarda-a no Git: `git init`, `git config user.name "O teu nome"`, `git config user.email "o teu email da escola"`, `git add .` e `git commit -m "Passo 5"`.
- O Node.js 22 ou mais recente: o `node --version` diz qual tens.
- Internet e o teu cluster do Atlas, onde está a base de teste do jogo.
- O browser, com as ferramentas de programador no separador "Rede".

## Preparar o projeto

1. Abre a pasta do jogo no Visual Studio Code e, no terminal, confirma que o passo 5 está guardado:

   ```bash
   git status
   git log --oneline
   ```

   O que deves ver: `nothing to commit, working tree clean` (nada para guardar), e o commit do passo 5 no topo da lista. Se o `git status` mostrar ficheiros, faz o commit do passo 5 antes de continuares, como na fase 9 desse passo.

2. O jogo precisa de três correções antes de continuares. A primeira é no passo 4: um `DELETE` do código `inicio` com um espaço à frente apagava a cena onde a história começa. O service comparava o texto do pedido, e o Mongoose tira o espaço quando procura. Em `src/services/cenas.service.js`, na `apagarCena`, troca a linha `if (codigo === CENA_INICIAL) {` por esta, que compara a cena que a base devolveu:

   ```js
     if (cena.codigo === CENA_INICIAL) {
   ```

   A segunda é no contrato. O primeiro parágrafo do `contrato-da-api.md` diz que todas as respostas são JSON, e a de uma cena apagada não tem corpo. Troca-o por este:

   ```markdown
   Todas as respostas da API, de sucesso e de erro, são JSON, menos a de uma cena apagada, que não tem corpo. Os pedidos e as respostas que aqui não estão não fazem parte da API.
   ```

   A terceira é no Mongoose, que tem falhas de segurança descobertas depois de o instalares. Instala a versão que as corrige, e guarda as três correções num commit só delas:

   ```bash
   npm install mongoose@9.13.7
   git commit -am "Correções: a cena inicio, o contrato e o Mongoose 9.13.7"
   ```

   O que deves ver: `found 0 vulnerabilities` e, no commit, `4 files changed`. São o `cenas.service.js`, o `contrato-da-api.md`, o `package.json` e o `package-lock.json`. Se o Git disser `nothing to commit`, o teu projeto já tinha as três.

3. Repõe as cenas da história na base de teste, porque as respostas deste laboratório contam com as onze cenas do seed:

   ```bash
   npm run seed
   ```

   O que deves ver: a ligação à `fechado-na-escola-teste`, quantas cenas o seed apagou e `Inseridas 11 cenas`. As cenas que criaste com o formulário do passo 5 saem da base. Com `O seed falhou`, segue [O seed ou o jogo não chegam à base de dados](#o-seed-ou-o-jogo-não-chegam-à-base-de-dados).

4. Liga o jogo no mesmo terminal, que fica com ele a correr até ao fim do laboratório:

   ```bash
   npm run dev
   ```

   O que deves ver: a mesma linha da base de teste, e depois `Fechado na escola em http://localhost:3000`. É o primeiro terminal, onde aparecem os pedidos e os erros.

5. Abre um segundo terminal na mesma pasta. É nele que vais escrever os comandos.

6. No browser, abre `http://localhost:3000/api/cenas`. O que deves ver: uma lista com as onze cenas, cada uma com todos os campos, do `_id` ao `__v`. É a lista que este laboratório vai mudar.

Se continuas o laboratório numa aula seguinte, abre a pasta e os dois terminais, e liga o jogo com `npm run dev` no primeiro, sem o seed. Depois, retoma na fase em que paraste.

## Fase 1: O contrato diz como se pede uma página

Escreves no contrato a lista nova, antes de qualquer código: os quatro parâmetros e a forma de uma página. Como nos passos anteriores, o contrato diz o que a API vai aceitar e responder. Rever: [O contrato diz como se pede uma página](../06-queries-e-paginacao.md#o-contrato-diz-como-se-pede-uma-página).

1. Abre o `contrato-da-api.md`. Substitui a secção `## GET /api/cenas` inteira, do título até à linha antes de `## GET /api/cenas/:codigo`, por esta:

   ````markdown
   ## GET /api/cenas

   Lista as cenas da história, uma página de cada vez. Primeiro vêm as cenas em que o jogo continua, depois as finais, e, em cada grupo, as cenas pela ordem do código.

   | Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
   | --- | --- | --- | --- | --- |
   | `final` | pesquisa | booleano | não | `true` ou `false`; só aparecem as cenas com esse `final` |
   | `destino` | pesquisa | texto | não | o código de uma cena, uma só vez; só aparecem as cenas com uma escolha que leva a ela |
   | `pagina` | pesquisa | inteiro | não | 1 ou mais; sem ele, 1 |
   | `limite` | pesquisa | inteiro | não | de 1 a 10; sem ele, 5 |

   Os outros parâmetros são ignorados. A resposta é uma página:

   ```json
   { "pagina": 3, "limite": 5, "total": 11, "totalPaginas": 3, "cenas": [{ "codigo": "fim-telhado", "titulo": "Cá fora!", "final": true }] }
   ```

   | Campo | Tipo | Significado |
   | --- | --- | --- |
   | `pagina` | inteiro | a página pedida |
   | `limite` | inteiro | o máximo de cenas por página |
   | `total` | inteiro | quantas cenas cumprem os filtros, contando todas as páginas |
   | `totalPaginas` | inteiro | quantas páginas há; 0 quando nenhuma cena cumpre os filtros |
   | `cenas` | lista | as cenas da página, cada uma só com o `codigo`, o `titulo` e o `final`; vazia depois da última página |

   | Código | Quando | Corpo |
   | --- | --- | --- |
   | 200 | os parâmetros são válidos, mesmo que nenhuma cena os cumpra | a página |
   | 400 | um parâmetro vem com um valor que não é válido, ou repetido | erro |
   ````

   O `destino` responde a uma pergunta de quem edita a história: que cenas levam à secretaria? Com `?destino=sotao`, a resposta é nenhuma: 200, com a lista vazia, porque nenhuma cena leva a um sótão. Com `GET /api/cenas/sotao`, pede-se a própria cena, que não existe: 404.

### Paragem 1

O contrato tem a lista nova, com os quatro parâmetros, a forma da página e os dois códigos. Compara o teu com o [contrato da pasta fechado-na-escola-passo-06](../../exemplos/acesso-a-dados/fechado-na-escola-passo-06/contrato-da-api.md), nos exemplos. Tem de ser igual, tirando a imagem do cabeçalho e a do rodapé, se o teu não as tiver.

## Fase 2: O servidor constrói o filtro

O controller passa a ler os dois filtros, cada um verificado e no seu tipo, e o repository constrói com eles o filtro do MongoDB. Nenhum valor do pedido chega à base sem passar pelo controller, que o verifica, e pelo repository, que constrói o filtro. Rever: [O servidor constrói o filtro](../06-queries-e-paginacao.md#o-servidor-constrói-o-filtro).

1. O filtro escreve-se no repository, a única camada que fala a língua do MongoDB. Em `src/repositories/cenas.repository.js`, a seguir à função `procurarTodas`, acrescenta:

   ```js
   /**
    * Constrói o filtro do MongoDB a partir dos critérios de uma pesquisa.
    * @param {object} criterios com final (booleano) e destino (texto), os dois opcionais e já verificados
    * @returns {object} o filtro, vazio quando não há critérios
    */
   function construirFiltro(criterios) {
     // O filtro começa vazio e só ganha as condições dos critérios que vieram.
     // Nenhum valor do pedido entra aqui sem ter passado pelo controller.
     const filtro = {};
     if (criterios.final !== undefined) {
       filtro.final = criterios.final;
     }
     if (criterios.destino !== undefined) {
       filtro["escolhas.destino"] = criterios.destino;
     }
     return filtro;
   }

   /**
    * Procura as cenas que cumprem os critérios de uma pesquisa.
    * @param {object} criterios com final e destino, os dois opcionais e já verificados
    * @returns {Promise<object[]>} as cenas encontradas, possivelmente nenhuma
    */
   export async function procurarCenas(criterios) {
     const filtro = construirFiltro(criterios);
     const cenas = await Cena.find(filtro);
     return cenas;
   }
   ```

   O `"escolhas.destino"` é o filtro da `procurarOrigens`, que o service usa antes de apagar uma cena. A `construirFiltro` não tem `export`, porque só as funções deste ficheiro a usam.

2. O service liga o controller ao repository. Em `src/services/cenas.service.js`, no `import` do repository, a seguir a `procurarTodas,`, acrescenta `procurarCenas,`. Depois, a seguir à função `listarCenas`, acrescenta:

   ```js
   /**
    * Devolve as cenas que cumprem os critérios de uma pesquisa.
    * @param {object} pesquisa com final (booleano) e destino (texto), os dois opcionais e já verificados pelo controller
    * @returns {Promise<object[]>} as cenas, possivelmente nenhuma
    */
   export async function pesquisarCenas(pesquisa) {
     // Os critérios são só os filtros: o repository recebe o que precisa para
     // construir o filtro, e mais nada.
     const criterios = {};
     if (pesquisa.final !== undefined) {
       criterios.final = pesquisa.final;
     }
     if (pesquisa.destino !== undefined) {
       criterios.destino = pesquisa.destino;
     }
     const cenas = await procurarCenas(criterios);
     return cenas;
   }
   ```

   Os `criterios` levam só os filtros, porque a `pesquisa` vai ter também a página e o limite, que não entram no filtro.

   A `listarCenas` fica, porque o formulário da cena nova, do passo 5, usa-a para as opções do destino. A lista da API passa a usar a `pesquisarCenas`.

3. O controller lê o pedido. Em `src/controllers/cenas.controller.js`, no `import` do service, troca `listarCenas,` por `pesquisarCenas,`. Depois, a seguir à constante `CAMPOS_DE_TEXTO`, acrescenta a função que lê os parâmetros:

   ```js
   /**
    * Lê os parâmetros de pesquisa da lista das cenas: só os do contrato,
    * cada um convertido para o seu tipo e verificado contra os seus limites.
    * Os parâmetros que o contrato não prevê ficam de fora, sem erro.
    * @param {object} query o req.query, com cada valor em texto, ou numa lista se vier repetido
    * @returns {object} { erro } com a mensagem do primeiro problema, ou { pesquisa } com os valores lidos
    */
   function lerPesquisa(query) {
     // No Express 5, o req.query não se reatribui. Os valores verificados vão
     // para um objeto próprio.
     const pesquisa = {};

     if (query.final !== undefined) {
       // Nos parâmetros de pesquisa tudo chega em texto: "true" e "false" passam a booleano
       // aqui. Qualquer outro valor, como "sim", "" ou uma lista, é recusado.
       if (query.final === "true") {
         pesquisa.final = true;
       } else if (query.final === "false") {
         pesquisa.final = false;
       } else {
         return { erro: "O parâmetro final tem de ser true ou false" };
       }
     }

     if (query.destino !== undefined) {
       // Repetido, como ?destino=corredor&destino=escadas, chega numa lista.
       if (typeof query.destino !== "string" || query.destino.trim() === "") {
         return { erro: "O parâmetro destino tem de ser o código de uma cena, e só pode vir uma vez" };
       }
       pesquisa.destino = query.destino.trim();
     }

     return { pesquisa: pesquisa };
   }
   ```

   É a forma da `lerCamposDaCena` do passo 4, para os parâmetros de pesquisa: devolve `{ erro }` ou `{ pesquisa }`. O `destino` é texto livre, e basta confirmar que veio uma só vez e que não está vazio. Rever: [Cada parâmetro passa ao seu tipo](../06-queries-e-paginacao.md#cada-parâmetro-passa-ao-seu-tipo).

4. Ainda no controller, substitui a função `listar` por esta, que usa a `lerPesquisa`:

   ```js
   /** GET /api/cenas, com os parâmetros opcionais ?final=, ?destino=, ?pagina= e ?limite= */
   export async function listar(req, res) {
     const leitura = lerPesquisa(req.query);
     if (leitura.erro) {
       res.status(400).json({ erro: leitura.erro });
       return;
     }
     const resultado = await pesquisarCenas(leitura.pesquisa);
     res.json(resultado);
   }
   ```

   Guarda os três ficheiros. O que deves ver no primeiro terminal: o jogo reinicia e volta a escrever `Fechado na escola em http://localhost:3000`. Se o terminal mostrar um erro, segue [O jogo reinicia e para](#o-jogo-reinicia-e-para-com-failed-running-srcserverjs).

5. No browser, abre `http://localhost:3000/api/cenas?final=true`. O que deves ver: uma lista com as quatro cenas finais, a `fim-telhado`, a `fim-alarme`, a `fim-ronda` e a `fim-ginasio`, ainda com todos os campos. O texto `"true"` do pedido chegou à base como o booleano `true`.

6. Abre `http://localhost:3000/api/cenas?destino=corredor`. O que deves ver: as quatro cenas com uma escolha que leva ao corredor, a `inicio`, a `carregador`, a `secretaria` e a `porta-principal`. A ordem ainda não está decidida, e pode não ser esta.

7. Abre `http://localhost:3000/api/cenas?final=sim`. O que deves ver: `{"erro":"O parâmetro final tem de ser true ou false"}`. Com o separador "Rede" aberto, recarrega a página: o pedido tem o código 400. Se todos os pedidos com `final` derem este erro, também o `?final=true`, vê [Todos os pedidos com final dão 400](#todos-os-pedidos-com-final-dão-400).

8. Antes de abrires o próximo endereço, prevê a resposta: `http://localhost:3000/api/cenas?final=true&destino=corredor` pede as cenas finais com uma escolha que leva ao corredor. Abre-o.

   O que deves ver: `[]`, a lista vazia, com o código 200. Uma cena final não tem escolhas, e por isso nenhuma cumpre as duas condições. Com dois campos no filtro, a cena tem de cumprir os dois, como no tema 02.

9. Abre `http://localhost:3000/api/cenas?texto=nada`, com um parâmetro que o contrato não tem. O que deves ver: as onze cenas. A `lerPesquisa` não lê o `texto`, que fica no `req.query` e nunca chega à base. Se o repository usasse o pedido como filtro, com `Cena.find(req.query)`, procurava as cenas cujo texto fosse exatamente "nada", e a lista vinha vazia.

### Paragem 2

A lista aceita o `final` e o `destino`, cada um verificado no controller, e o repository constrói o filtro. Um valor que não serve dá 400, e uma pesquisa sem resultados dá a lista vazia.

## Fase 3: A lista leva só os campos que usa

Cada cena da lista passa a levar só o código, o título e o final, e o resto fica para o `GET /api/cenas/:codigo`. É a projeção do tema 02, agora no segundo argumento do `find`. Rever: [A lista leva só os campos que usa](../06-queries-e-paginacao.md#a-lista-leva-só-os-campos-que-usa).

1. Em `src/repositories/cenas.repository.js`, a seguir à linha do `import`, acrescenta a projeção, numa constante:

   ```js
   // A projeção da lista: o editor da história precisa de saber que cena é e se
   // acaba a partida, e não do texto nem das escolhas. O _id: 0 esconde o _id,
   // porque no jogo uma cena pede-se pelo código.
   const CAMPOS_DA_LISTA = { _id: 0, codigo: 1, titulo: 1, final: 1 };
   ```

2. Na `procurarCenas`, troca a linha do `find` por esta, com a projeção como segundo argumento:

   ```js
     const cenas = await Cena.find(filtro, CAMPOS_DA_LISTA);
   ```

   Guarda. O jogo reinicia sozinho.

3. Abre outra vez `http://localhost:3000/api/cenas?final=true`. O que deves ver: as mesmas quatro cenas, cada uma só com três campos, como `{"codigo":"fim-telhado","titulo":"Cá fora!","final":true}`. A projeção não muda que cenas vêm, porque isso é trabalho do filtro: muda só o que vem de cada uma.

   Também se podiam tirar os campos com um `map`, no controller. Mas aí as cenas vinham inteiras da base até ao servidor, e só lá se deitava fora o que sobrava. Com a projeção na consulta, o texto e as escolhas nem saem da base.

4. Provoca um erro de propósito: na `CAMPOS_DA_LISTA`, acrescenta `texto: 0` a seguir a `final: 1`, guarda e recarrega a página. O que deves ver: `{"erro":"Erro interno do servidor"}`, e no primeiro terminal `Erro interno: Cannot do exclusion on field texto in inclusion projection`. Numa projeção não se misturam campos a mostrar com campos a esconder, a não ser o `_id: 0`, e quem recusa é o MongoDB. Para corrigir, tira o `texto: 0` e guarda.

5. Abre `http://localhost:3000/cenas/nova`, a página do formulário do passo 5. O que deves ver: o formulário, com as onze cenas na lista do destino. O formulário usa a `listarCenas`, que continua a trazer as cenas inteiras.

### Paragem 3

A lista da API traz só o código, o título e o final de cada cena, e o formulário do passo 5 continua como estava.

## Fase 4: Uma página salta e limita

A lista passa a vir aos bocados de cinco cenas, na forma de página do contrato. O controller lê a página e o limite, o service calcula o salto, e o repository salta, limita e conta. Rever: [Uma página salta e limita](../06-queries-e-paginacao.md#uma-página-salta-e-limita).

1. Os limites da página são do contrato, e verificam-se no controller. Em `src/controllers/cenas.controller.js`, a seguir à constante `CAMPOS_DE_TEXTO`, acrescenta:

   ```js
   // Os limites da paginação, do contrato. Sem o máximo, um pedido com
   // ?limite=100000 obrigava a base a devolver as cenas todas de uma vez.
   const LIMITE_POR_OMISSAO = 5;
   const LIMITE_MAXIMO = 10;
   ```

2. Na `lerPesquisa`, o objeto `pesquisa` passa a começar com a página e o limite por omissão. Substitui o comentário e a linha `const pesquisa = {};` por:

   ```js
     // No Express 5, o req.query não se reatribui. Os valores verificados vão
     // para um objeto próprio, que já começa com a página e o limite por omissão.
     const pesquisa = { pagina: 1, limite: LIMITE_POR_OMISSAO };
   ```

3. Ainda na `lerPesquisa`, antes da última linha, `return { pesquisa: pesquisa };`, acrescenta a leitura dos dois parâmetros da página:

   ```js
     if (query.pagina !== undefined) {
       // O Number("") dá 0, e uma lista dá NaN: os dois ficam de fora no if.
       const pagina = Number(query.pagina);
       if (!Number.isInteger(pagina) || pagina < 1) {
         return { erro: "O parâmetro pagina tem de ser um número inteiro, 1 ou maior" };
       }
       pesquisa.pagina = pagina;
     }

     if (query.limite !== undefined) {
       const limite = Number(query.limite);
       if (!Number.isInteger(limite) || limite < 1 || limite > LIMITE_MAXIMO) {
         return { erro: `O parâmetro limite tem de ser um número inteiro de 1 a ${LIMITE_MAXIMO}` };
       }
       pesquisa.limite = limite;
     }
   ```

   Guarda e abre `http://localhost:3000/api/cenas?limite=11`. O que deves ver: `{"erro":"O parâmetro limite tem de ser um número inteiro de 1 a 10"}`, com o código 400. Com um limite aceite, a lista ainda vem inteira.

4. Uma página precisa de uma ordem, para a página 2 continuar onde a 1 acabou. A ordem do contrato tem duas partes, e nesta fase escreves só a primeira: as cenas em que o jogo continua, e depois as finais. Em `src/repositories/cenas.repository.js`, a seguir à constante `CAMPOS_DA_LISTA`, acrescenta:

   ```js
   // A ordem da lista: primeiro as cenas em que o jogo continua (final false),
   // depois as finais.
   const ORDEM_DA_LISTA = { final: 1 };
   ```

   O `false` vem antes do `true` numa ordem crescente, como o 0 antes do 1.

5. Substitui a função `procurarCenas` inteira por esta, que recebe também quantas cenas saltar e quantas devolver:

   ```js
   /**
    * Procura uma página da lista das cenas que cumprem os critérios.
    * @param {object} criterios com final e destino, os dois opcionais e já verificados
    * @param {number} salto quantas cenas saltar, a contar do início da lista
    * @param {number} limite quantas cenas devolver, no máximo
    * @returns {Promise<object[]>} as cenas da página, só com o código, o título e o final, possivelmente nenhuma
    */
   export async function procurarCenas(criterios, salto, limite) {
     const filtro = construirFiltro(criterios);
     // Como na barra do Atlas, primeiro ordena-se, depois salta-se e só no fim
     // se limita, seja qual for a ordem por que se escrevem.
     const cenas = await Cena.find(filtro, CAMPOS_DA_LISTA).sort(ORDEM_DA_LISTA).skip(salto).limit(limite);
     return cenas;
   }
   ```

6. O total conta as cenas de todas as páginas, com o mesmo filtro e sem o salto nem o limite. A seguir à `procurarCenas`, acrescenta:

   ```js
   /**
    * Conta as cenas que cumprem os critérios, em todas as páginas.
    * @param {object} criterios com final e destino, os dois opcionais e já verificados
    * @returns {Promise<number>} quantas cenas há, possivelmente 0
    */
   export async function contarCenas(criterios) {
     const total = await Cena.countDocuments(construirFiltro(criterios));
     return total;
   }
   ```

   Rever: [O total diz quantas páginas há](../06-queries-e-paginacao.md#o-total-diz-quantas-páginas-há).

7. As contas da página ficam no service, porque não têm nada de HTTP nem de MongoDB. Em `src/services/cenas.service.js`, no `import` do repository, a seguir a `procurarCenas,`, acrescenta `contarCenas,`. Depois, substitui a função `pesquisarCenas` inteira por esta:

   ```js
   /**
    * Devolve uma página da lista das cenas, com as que cumprem os critérios.
    * @param {object} pesquisa a pagina e o limite, inteiros já verificados pelo
    *   controller, e os critérios opcionais final (booleano) e destino (texto)
    * @returns {Promise<object>} { pagina, limite, total, totalPaginas, cenas }, a forma do contrato
    */
   export async function pesquisarCenas(pesquisa) {
     // Os critérios dizem que cenas interessam; a página e o limite dizem que
     // bocado da lista se quer. O repository recebe-os em separado.
     const criterios = {};
     if (pesquisa.final !== undefined) {
       criterios.final = pesquisa.final;
     }
     if (pesquisa.destino !== undefined) {
       criterios.destino = pesquisa.destino;
     }
     // A página 1 salta 0 cenas, a página 2 salta as da página 1, e assim por diante.
     const salto = (pesquisa.pagina - 1) * pesquisa.limite;
     const cenas = await procurarCenas(criterios, salto, pesquisa.limite);
     const total = await contarCenas(criterios);
     return {
       pagina: pesquisa.pagina,
       limite: pesquisa.limite,
       total: total,
       // O Math.ceil arredonda para cima: 11 cenas, 5 por página, dão 3 páginas,
       // e a última tem só uma cena. Sem cenas, dá 0 páginas.
       totalPaginas: Math.ceil(total / pesquisa.limite),
       cenas: cenas,
     };
   }
   ```

   Guarda os três ficheiros. O jogo reinicia sozinho.

8. Abre `http://localhost:3000/api/cenas`. O que deves ver: um objeto, que começa por `{"pagina":1,"limite":5,"total":11,"totalPaginas":3,"cenas":[`, com cinco cenas, todas com `"final":false`. A página tem o tamanho do limite por omissão, e o total conta as onze cenas.

   O contrato pede também a ordem do código, e estas cinco não a seguem. A ordem ainda só tem o `final`, e as sete cenas com `"final":false` estão empatadas.

9. Abre `http://localhost:3000/api/cenas?pagina=3`. O que deves ver: `"pagina":3` e uma só cena, final. As páginas 1 e 2 têm cinco cenas cada, e sobra uma para a 3.

10. Antes de abrires o próximo endereço, prevê a resposta: `http://localhost:3000/api/cenas?pagina=4` pede uma página que já não existe. Abre-o.

    O que deves ver: o código 200, com `"total":11`, `"totalPaginas":3` e `"cenas":[]`. O salto é 15, mais do que as onze cenas, e a página vem vazia, sem erro, como diz o contrato.

### Paragem 4

A lista chega aos bocados de cinco cenas, com o total e o número de páginas, e o controller recusa a página e o limite fora do contrato.

## Fase 5: A ordenação precisa de um desempate

Juntas as três páginas e vês o que a ordem só pelo `final` faz às cenas empatadas. Depois, acrescentas à ordem um desempate, o código, que não se repete. Rever: [A ordenação precisa de um desempate](../06-queries-e-paginacao.md#a-ordenação-precisa-de-um-desempate).

1. Abre as três páginas em três separadores e procura um código repetido, ou um que falte:

   - `http://localhost:3000/api/cenas?pagina=1`
   - `http://localhost:3000/api/cenas?pagina=2`
   - `http://localhost:3000/api/cenas?pagina=3`

   As onze cenas deviam aparecer uma vez cada. O que podes ver: uma cena em duas páginas e outra em nenhuma. Por exemplo, a `inicio` e a `secretaria` nas páginas 1 e 2, e a `escadas` e a `sala-12` em nenhuma. Entre cenas empatadas, a base não garante ordem nenhuma. Cada página é um pedido separado, e em cada um pode ordená-las de outra maneira.

2. Se as tuas três páginas tiverem as onze cenas, sem repetidas, experimenta com quatro cenas por página, nas páginas 1, 2 e 3:

   - `http://localhost:3000/api/cenas?limite=4&pagina=1`
   - `http://localhost:3000/api/cenas?limite=4&pagina=2`
   - `http://localhost:3000/api/cenas?limite=4&pagina=3`

   O que podes ver: outra vez cenas repetidas e em falta, ou as onze certas. Mesmo que as páginas venham certas no teu computador, a base não o garante. Com outro limite, outra versão do MongoDB ou mais cenas, a mesma ordem pode falhar.

3. O desempate é um último campo na ordem, com um valor que nunca se repete. No jogo é o código, porque o service não deixa criar duas cenas com o mesmo. Em `src/repositories/cenas.repository.js`, substitui a constante `ORDEM_DA_LISTA` e o comentário por cima dela por:

   ```js
   // A ordem da lista: primeiro as cenas em que o jogo continua (final false),
   // depois as finais. Há muitas cenas com o mesmo final, e entre elas a base não
   // garante ordem nenhuma. O código, que não se repete, desempata.
   const ORDEM_DA_LISTA = { final: 1, codigo: 1 };
   ```

   O título não servia: nada impede duas cenas com o mesmo, e o formulário do passo 5 aceita um título que já existe.

   Guarda. O jogo reinicia sozinho.

4. Abre outra vez as três páginas de cinco cenas. O que deves ver:

   | Página | Cenas, por esta ordem |
   | ---: | --- |
   | 1 | `carregador`, `corredor`, `escadas`, `inicio`, `porta-principal` |
   | 2 | `sala-12`, `secretaria`, `fim-alarme`, `fim-ginasio`, `fim-ronda` |
   | 3 | `fim-telhado` |

   As onze cenas aparecem uma vez cada: primeiro as sete que não são finais, por ordem do código, e depois as quatro finais, também por ordem do código. A ordem é sempre esta, seja qual for o limite.

### Paragem 5

A lista tem a ordem do contrato, com o desempate pelo código, e as páginas juntas dão as onze cenas, sem repetidas nem em falta.

## Fase 6: Um índice poupa trabalho à base

Medes quantas cenas a base lê para encontrar uma cena pelo código, a procura que o jogo faz a cada cena que mostra e a cada escolha do jogador. Depois, pões um índice único no código e medes outra vez. Rever: [Um índice poupa trabalho à base](../06-queries-e-paginacao.md#um-índice-poupa-trabalho-à-base).

1. A medição é um script à parte, como o seed. Cria `src/medir-procura.js` com este conteúdo:

   ```js
   // src/medir-procura.js: mostra quanto trabalho tem a base para encontrar uma cena pelo código.
   // Corre-se à parte, com npm run medir. Não muda nada na base: pede ao MongoDB
   // que conte o que leu para responder à mesma consulta que o jogo faz a cada cena.
   import mongoose from "mongoose";
   import { ligarBaseDeDados } from "./db/mongoose.js";
   import { Cena } from "./models/cena.model.js";

   try {
     await ligarBaseDeDados();
     // O Mongoose cria os índices do modelo quando se liga, sem esperar por eles.
     // O init devolve a promessa dessa criação: com o await, a medição só começa
     // depois de os índices existirem.
     await Cena.init();
     // O explain não devolve a cena: devolve o relatório de como a base a procurou.
     // Com "executionStats", o relatório traz os números da execução.
     const relatorio = await Cena.find({ codigo: "sala-12" }).explain("executionStats");
     const numeros = relatorio.executionStats;
     console.log(`Cenas devolvidas: ${numeros.nReturned}`);
     console.log(`Cenas lidas pela base: ${numeros.totalDocsExamined}`);
   } catch (erro) {
     console.error(`A medição falhou: ${erro.message}`);
   }

   // Como no seed: sem fechar a ligação, o programa não voltava ao terminal.
   await mongoose.disconnect();
   ```

   O script liga-se à base como o seed, faz uma consulta e desliga-se. O jogo não usa este ficheiro, e por isso não reinicia.

2. Para o correres como o seed, dá-lhe um script no `package.json`. Na secção `"scripts"`, a seguir à linha do `"seed"`, acrescenta a linha do `"medir"`. A linha do `"seed"` ganha uma vírgula no fim, porque já não é a última:

   ```json
       "seed": "node --env-file=.env src/seed.js",
       "medir": "node --env-file=.env src/medir-procura.js"
   ```

3. Antes de correres, prevê: para encontrar a `sala-12`, uma de onze cenas, quantas cenas lê a base? Depois, no segundo terminal, corre:

   ```bash
   npm run medir
   ```

   O que deves ver:

   ```text
   Ligada à base de dados fechado-na-escola-teste
   Cenas devolvidas: 1
   Cenas lidas pela base: 11
   ```

   A base leu as onze cenas para devolver uma: sem índice, não sabe onde está a `sala-12`, e lê a coleção toda. O jogo faz esta procura a cada cena que mostra e a cada escolha. Com `Missing script: "medir"`, segue [este problema](#missing-script-medir).

4. Em `src/models/cena.model.js`, no campo `codigo`, a seguir à linha do `maxlength`, acrescenta:

   ```js
       // O unique não é uma regra como as outras: o Mongoose pede ao MongoDB um
       // índice único no código. Com ele, a base encontra uma cena pelo código
       // sem ler as outras, e recusa uma segunda cena com o mesmo código.
       unique: true,
   ```

   Guarda. O jogo reinicia, e ao ligar-se o Mongoose pede à base o índice que o schema passou a ter.

5. No segundo terminal, corre outra vez `npm run medir`. O que deves ver: `Cenas devolvidas: 1` e `Cenas lidas pela base: 1`. A base foi ao índice do código, encontrou `sala-12` e leu só essa cena. A resposta é a mesma, e o trabalho passou de onze cenas para uma. Se continuar a dizer 11, vê [A medição continua a dizer 11 cenas lidas](#a-medição-continua-a-dizer-11-cenas-lidas).

6. No Atlas, no "Data Explorer", abre a coleção `cenas` da base `fechado-na-escola-teste` e o separador "Indexes" (índices). O que deves ver: dois índices, o `_id_`, que o MongoDB cria em todas as coleções, e o `codigo_1`, marcado como único (`UNIQUE`). O `1` do nome quer dizer ordem crescente, como na ordenação.

   Ser único também protege o código. O service já recusa um repetido, com o 409, mas primeiro verifica e só depois insere. Dois pedidos ao mesmo tempo podem passar os dois pela verificação, e aí é o índice que recusa o segundo.

### Paragem 6

O código das cenas tem um índice único, e a base encontra uma cena pelo código sem ler as outras.

## Fase 7: Cada linha do contrato verifica-se com um pedido

Reconstróis a base de teste e verificas cada linha da lista nova no contrato com um pedido, pela ordem de uma tabela. Rever: [Cada linha do contrato verifica-se com um pedido](../04-api-express-e-contratos.md#cada-linha-do-contrato-verifica-se-com-um-pedido).

1. Põe a base de teste como no início, com o seed, no segundo terminal:

   ```bash
   npm run seed
   ```

   O que deves ver: as onze cenas inseridas, como na preparação do projeto. As respostas da tabela contam com elas. O índice da fase 6 continua lá: o `deleteMany` do seed apaga os documentos, e não a coleção nem os seus índices.

2. Abre no browser cada endereço desta lista, pela ordem. Todos começam por `http://localhost:3000/api/cenas`, e a tabela mostra só o que vem a seguir:

   | N.º | Pedido | Código | O que deves ver |
   | ---: | --- | ---: | --- |
   | 1 | (nada) | 200 | página 1 de 3, `total` 11: `carregador`, `corredor`, `escadas`, `inicio`, `porta-principal` |
   | 2 | `?pagina=2` | 200 | `sala-12`, `secretaria`, `fim-alarme`, `fim-ginasio`, `fim-ronda` |
   | 3 | `?pagina=3` | 200 | só a `fim-telhado` |
   | 4 | `?pagina=4` | 200 | `cenas` vazia, `total` 11 |
   | 5 | `?final=true` | 200 | `total` 4, `totalPaginas` 1: `fim-alarme`, `fim-ginasio`, `fim-ronda`, `fim-telhado` |
   | 6 | `?destino=corredor` | 200 | `total` 4: `carregador`, `inicio`, `porta-principal`, `secretaria` |
   | 7 | `?final=false&destino=corredor&limite=2&pagina=2` | 200 | `porta-principal` e `secretaria`; `total` 4, `totalPaginas` 2 |
   | 8 | `?destino=sotao` | 200 | `total` 0, `totalPaginas` 0, `cenas` vazia |
   | 9 | `?limite=10&pagina=2` | 200 | só a `fim-telhado`; `totalPaginas` 2 |
   | 10 | `?cor=azul` | 200 | o mesmo que o pedido 1: a `cor` é ignorada |
   | 11 | `?final=sim` | 400 | `{"erro":"O parâmetro final tem de ser true ou false"}` |
   | 12 | `?destino=corredor&destino=escadas` | 400 | `{"erro":"O parâmetro destino tem de ser o código de uma cena, e só pode vir uma vez"}` |
   | 13 | `?pagina=0` | 400 | `{"erro":"O parâmetro pagina tem de ser um número inteiro, 1 ou maior"}` |
   | 14 | `?pagina=` | 400 | o mesmo erro do pedido 13 |
   | 15 | `?limite=11` | 400 | `{"erro":"O parâmetro limite tem de ser um número inteiro de 1 a 10"}` |

   Vês o código no separador "Rede", na coluna "Status" (estado). Em todas as respostas 200, cada cena tem só o `codigo`, o `titulo` e o `final`.

   O pedido 7 tem os quatro parâmetros e passa por todas as camadas. O controller lê e verifica os quatro. O service põe os filtros de um lado, a página e o limite do outro, e calcula o salto, que é 2. O repository constrói o filtro com o `final` e o `destino`, ordena, salta duas, limita a duas e conta as que cumprem o filtro. No fim, o service junta tudo na forma do contrato.

3. Se alguma linha não conferir, descobre em que camada está a causa, corrige-a e volta a fazer o pedido dessa linha. Cada parte da resposta vem de uma camada:

   | O que está errado | Onde procurar |
   | --- | --- |
   | um 400 que não devia vir, ou um 400 que falta, ou a mensagem | a `lerPesquisa`, no controller |
   | as cenas da página, a ordem ou os campos de cada cena | a `construirFiltro`, a `procurarCenas` e as duas constantes, no repository |
   | o `total` | a `contarCenas`, no repository |
   | o `totalPaginas`, ou a página certa com as cenas de outra | o salto e o `Math.ceil`, na `pesquisarCenas` do service |

4. Joga um pouco, para confirmares que as páginas do jogo não mudaram: abre `http://localhost:3000/`, carrega em "Começar" e faz duas ou três escolhas. O que deves ver: as cenas, como no passo 5. Cada cena que se abre é uma procura pelo código, que agora usa o índice.

### Paragem 7

A lista dá as quinze respostas da tabela, com os códigos 200 e 400, e o jogo continua a jogar-se como no passo 5.

## Fase 8: Um commit guarda uma fotografia do projeto

Confirmas que a cadeia de ligação não está em nenhum ficheiro que vai para o Git, e guardas o passo 6 num commit. Rever: [Um commit guarda uma fotografia do projeto](../03-arquitetura-e-setup-node.md#um-commit-guarda-uma-fotografia-do-projeto).

1. No segundo terminal, corre `git status`. O que deves ver: em "Changes not staged for commit" (alterações por preparar), como `modified`, seis ficheiros. São o `contrato-da-api.md`, o `package.json` e, em `src`, o modelo, o repository, o service e o controller das cenas. Em "Untracked files" (ficheiros que o Git ainda não segue), o `src/medir-procura.js`. O `.env` não está na lista: o `.gitignore` deixa-o sempre de fora.

2. Confirma que a cadeia de ligação do Atlas não está em nenhum ficheiro que o Git segue:

   ```bash
   git grep -n --untracked "mongodb.net"
   ```

   O que deves ver: nenhuma linha. O `--untracked` faz o `git grep` procurar também no `medir-procura.js`, que o Git ainda não segue, e deixa de fora o `.env`, que o `.gitignore` exclui. Se o comando mostrar um ficheiro com a cadeia, tira-a de lá antes do commit e chama o professor.

3. Faz o commit e vê o histórico:

   ```bash
   git add .
   git commit -m "Passo 6: a lista das cenas, página a página, com filtros e um índice"
   git log --oneline
   ```

   O que deves ver: no topo do `git log`, o commit do passo 6, e por baixo os dos passos anteriores. Se o Git pedir o teu nome, com `Please tell me who you are` ou `Your name and email address were configured automatically`, segue [este problema](#please-tell-me-who-you-are-ou-your-name-and-email-address-were-configured-automatically).

4. No primeiro terminal, faz Ctrl+C, e o jogo para. O que deves ver: o terminal fica outra vez à espera de comandos, e o browser já não chega a `http://localhost:3000/`.

### Paragem 8

O passo 6 está guardado no Git, o jogo está parado, e o teu projeto está igual à pasta [fechado-na-escola-passo-06](../../exemplos/acesso-a-dados/fechado-na-escola-passo-06/README.md), o ponto de partida do passo 7. O [passo 7](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/laboratorios/06-cookies-e-sessoes-laboratorio.md) faz-se em Sistemas de Informação, e continua este projeto. Não há envio: o professor vê o passo 6 na sala, no teu projeto, no commit e nas respostas da tabela da fase 7.

## Se alguma coisa falhar

1. Os comandos correm na pasta do jogo, onde está o `package.json`? O [laboratório do passo 1](03-arquitetura-e-setup-node-laboratorio.md#se-alguma-coisa-falhar) diz como se vê, e a [fase 3](03-arquitetura-e-setup-node-laboratorio.md#fase-3-a-api-responde-com-dados-e-não-com-páginas) dele, como se abre o separador "Rede".
2. O jogo voltou a arrancar? Sempre que guardas um `.js` que o jogo usa, o primeiro terminal reinicia o jogo e escreve outra vez `Fechado na escola em http://localhost:3000`. Se escrever um erro, segue [O jogo reinicia e para](#o-jogo-reinicia-e-para-com-failed-running-srcserverjs).
3. O browser mostra `{"erro":"Erro interno do servidor"}`? A causa está no primeiro terminal, na linha que começa por `Erro interno:`. Procura-a nos títulos abaixo.
4. O teu código está igual ao do laboratório? No fim, os teus ficheiros ficam como os da pasta [fechado-na-escola-passo-06](../../exemplos/acesso-a-dados/fechado-na-escola-passo-06/README.md), nos exemplos. A meio, compara função a função com os blocos da última fase que fizeste.

### O seed ou o jogo não chegam à base de dados

Aparece `O seed falhou`, ou o jogo fica parado com `Não foi possível ligar à base de dados`. A causa costuma ser uma de três: falta a internet, a cadeia de ligação do `.env` está errada, ou o Atlas não conhece o endereço IP da rede onde estás. A mensagem diz qual é, e o [laboratório do passo 1](03-arquitetura-e-setup-node-laboratorio.md#se-alguma-coisa-falhar) tem a solução de cada uma.

### O jogo reinicia e para, com "Failed running 'src/server.js'"

Um ficheiro `.js` tem um erro, e o `--watch` não arranca o jogo enquanto não o corrigires. A linha de cima diz o tipo do erro, como `SyntaxError`, o que está mal e, muitas vezes, o ficheiro. Uma mensagem como `does not provide an export named 'pesquisarCenas'` quer dizer que a função está num `import` e falta-lhe o `export`. Ou então o nome está escrito de outra maneira num dos dois ficheiros. Depois de corrigires e guardares, o jogo arranca sozinho.

### listarCenas is not defined

O jogo arranca, mas a lista responde 500, e o terminal mostra `Erro interno: listarCenas is not defined`. No passo 3 da [fase 2](#fase-2-o-servidor-constrói-o-filtro), o `import` do controller trocou a `listarCenas` pela `pesquisarCenas`, e a `listar` ainda chama a função antiga. Substitui a `listar` pela do passo 4 dessa fase.

### Todos os pedidos com final dão 400

Até o `?final=true` dá o erro do `final`. Na `lerPesquisa`, a comparação está escrita com o booleano, `query.final === true`, sem aspas. O valor do pedido é o texto `"true"`, e o `===` entre um texto e um booleano dá sempre `false`. Escreve os dois valores entre aspas, `"true"` e `"false"`.

### A lista continua a vir com todos os campos, ou sem a forma de página

O jogo não reiniciou depois de guardares, ou a função que mudaste não é a que a rota usa. Confirma no primeiro terminal que o jogo voltou a arrancar, e que a `listar` do controller chama a `pesquisarCenas`, e não a `listarCenas`.

### Cannot do exclusion on field texto in inclusion projection

O terminal mostra `Erro interno:` com esta mensagem, e a lista responde 500. A `CAMPOS_DA_LISTA` mistura campos com `1` e com `0`. Só o `_id` pode ter `0` numa projeção de campos a mostrar. Tira o campo com `0`, como no passo 4 da [fase 3](#fase-3-a-lista-leva-só-os-campos-que-usa).

### The comparison function must be either a function or undefined

Este `TypeError` aparece no primeiro terminal, e a lista dá 500. O `sort` ficou depois do `await`, a ordenar o array que já veio da base, e o `sort` de um array só aceita uma função. A ordem vai na consulta, antes do `await`, como no passo 5 da [fase 4](#fase-4-uma-página-salta-e-limita): `await Cena.find(filtro, CAMPOS_DA_LISTA).sort(ORDEM_DA_LISTA)...`.

### Missing script: "medir"

O `npm run medir` responde `npm error Missing script: "medir"`. A linha do `"medir"` não está na secção `"scripts"` do `package.json`, ou o ficheiro não foi guardado. Um erro que fala de `JSON`, com qualquer script, é uma vírgula: falta no fim da linha do `"seed"`, ou sobra no fim da do `"medir"`. Volta ao passo 2 da [fase 6](#fase-6-um-índice-poupa-trabalho-à-base).

### A medição continua a dizer 11 cenas lidas

O índice não existe. Confirma que o `unique: true` está dentro do campo `codigo` do `cenaSchema`, e não no `escolhaSchema` nem noutro campo, e que guardaste o `cena.model.js`. Depois corre outra vez o `npm run medir`: o `Cena.init()` do script pede o índice à base antes de medir. No separador "Indexes" do Atlas, o `codigo_1` tem de aparecer.

### Please tell me who you are, ou Your name and email address were configured automatically

O Git ainda não sabe quem és nesta pasta. Acontece numa pasta copiada dos exemplos sem o `git config` de [O que precisas](#o-que-precisas). Escreve os dois comandos, `git config user.name "O teu nome"` e `git config user.email "o teu email da escola"`, e faz o commit outra vez, se o Git o recusou. Se o commit ficou feito com o nome da conta do computador, os seguintes já levam o teu. Não uses o `--global` que o Git sugere: os computadores da escola são partilhados, e o teu nome passava para quem viesse a seguir.

## Desafios

1. Dois pedidos ao mesmo tempo. Numa página do jogo, cola na consola o bloco do passo 2 da [fase 8 do passo 4](05-ligacao-segura-crud-e-regras-de-dominio-laboratorio.md#fase-8-cada-linha-do-contrato-verifica-se-com-um-pedido), que traz a função `pedir`. Depois, envia duas vezes a mesma cena nova, ao mesmo tempo: `const cave = { codigo: "cave", titulo: "A cave", texto: "Escuro.", final: true };` e `await Promise.all([pedir("POST", "/api/cenas", cave), pedir("POST", "/api/cenas", cave)]);`. Repete com outros códigos, `cave2`, `cave3`, até um dos dois pedidos dar 500 em vez de 409. Faz com que o segundo receba sempre o 409 do contrato. Pista: o primeiro terminal mostra a causa do 500, um erro com o código 11000, e o middleware de erros já escolhe a resposta pelo tipo de cada erro.
2. A ordem escolhida por quem pede. A lista ganha o parâmetro `ordem`, com dois valores: `final`, a ordem de agora, que fica por omissão, e `titulo`, as cenas pelo título, de A a Z. Escreve-o no contrato, com o 400 para outro valor, e cumpre-o. Pista: um objeto com as ordens aceites, uma por nome. O texto do pedido escolhe uma delas, e nunca entra no `sort`.

## Antes de terminares

- [ ] O contrato tem a lista nova, com os quatro parâmetros e a forma da página.
- [ ] A lista dá as quinze respostas da tabela da fase 7, e cada cena traz só o código, o título e o final.
- [ ] As três páginas de cinco cenas juntas dão as onze cenas, cada uma uma vez, pela ordem do contrato.
- [ ] O `npm run medir` escreve `Cenas lidas pela base: 1`, e o Atlas mostra o índice `codigo_1`.
- [ ] O commit do passo 6 está no topo do `git log --oneline`, e o `git grep -n --untracked "mongodb.net"` não escreveu nada antes do commit.
- [ ] O jogo está parado.
- [ ] Consegues explicar, por palavras tuas, o caminho de um pedido da lista. O que lê o controller, que contas faz o service e que duas consultas faz o repository? E porque é que a ordem acaba no código?

![Rodapé](../../imagens/rodape.png)
