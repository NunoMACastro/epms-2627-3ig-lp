![Cabeçalho](../../imagens/cabecalho.png)

# Ficha de exercícios: Queries e paginação

Treinas, com o clube de videojogos da escola, o que o guia fez com a papelaria. Lês os parâmetros de uma lista paginada, constróis o filtro, ordenas com desempate, escolhes um índice e encontras erros nas contas da página. Os exercícios 1 a 6 são obrigatórios, por esta ordem, e nenhum precisa do Atlas. Trabalhas numa pasta `ficha-06`, na raiz de um projeto teu com `"type": "module"` no `package.json`, como a `papelaria-api` ou a `cinema-da-escola`, e não na pasta do jogo. Sem um desses projetos, serve uma pasta com um `package.json` que diga só `{ "type": "module" }`. As respostas dos exercícios 1, 2, 3 e 6, e as dos desafios, vão para um `respostas-06.md`, com o número de cada alínea. Entregas a pasta com ele e com os ficheiros dos exercícios 4 e 5. Para rever: o [guia do tema](../06-queries-e-paginacao.md) e o [laboratório](../laboratorios/06-queries-e-paginacao-laboratorio.md).

## O cenário

O clube de videojogos da escola, que conheces da ficha do tema 05, comprou mais quatro jogos, e a `clube-api` passou a ter uma lista paginada. O clube acrescentou também a regra que faltava: não há dois jogos com o mesmo título. Na base de teste, a coleção `jogos` tem estes dez:

| `titulo` | `genero` | `jogadoresMax` | `disponivel` | `requisicoes` |
| --- | --- | ---: | --- | ---: |
| Minecraft | Construção | 8 | `true` | 14 |
| Mario Kart 8 | Corrida | 4 | `false` | 21 |
| Tetris | Puzzle | 1 | `true` | 3 |
| Rocket League | Desporto | 4 | `true` | 9 |
| Among Us | Festa | 10 | `true` | 0 |
| Overcooked 2 | Festa | 4 | `false` | 6 |
| EA Sports FC 25 | Desporto | 4 | `true` | 14 |
| Portal 2 | Puzzle | 2 | `false` | 9 |
| Just Dance 2025 | Festa | 6 | `true` | 6 |
| Stardew Valley | Construção | 4 | `true` | 3 |

O contrato da `clube-api` diz isto sobre a lista:

**GET /api/jogos.** Lista os jogos, uma página de cada vez. Primeiro vêm os mais requisitados, e os jogos com as mesmas requisições vêm pelo título, de A a Z.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `genero` | pesquisa | texto | não | `Construção`, `Corrida`, `Puzzle`, `Desporto` ou `Festa`, uma só vez |
| `disponivel` | pesquisa | booleano | não | `true` ou `false` |
| `jogadores` | pesquisa | inteiro | não | de 1 a 16; só aparecem os jogos em que podem jogar pelo menos esses jogadores |
| `pagina` | pesquisa | inteiro | não | 1 ou mais; sem ele, 1 |
| `limite` | pesquisa | inteiro | não | de 1 a 6; sem ele, 3 |

Os outros parâmetros são ignorados. A resposta é `{ pagina, limite, total, totalPaginas, jogos }`, e cada jogo da lista traz só o `_id`, o `titulo`, o `genero` e o `disponivel`. Responde 200 com os parâmetros válidos, mesmo sem jogos, e 400 quando um parâmetro tem um valor que não é válido, ou vem repetido.

## Ler e decidir

### Exercício 1: ler o contrato

Para cada pedido, escreve o código da resposta. Quando é 200, escreve também o `total`, o `totalPaginas` e os títulos da página, pela ordem do contrato.

| N.º | Pedido |
| ---: | --- |
| 1 | `/api/jogos` |
| 2 | `/api/jogos?pagina=4` |
| 3 | `/api/jogos?pagina=5` |
| 4 | `/api/jogos?disponivel=true&limite=6` |
| 5 | `/api/jogos?genero=Festa&jogadores=4` |
| 6 | `/api/jogos?jogadores=5` |
| 7 | `/api/jogos?limite=0` |

Rever: [O contrato diz como se pede uma página](../06-queries-e-paginacao.md#o-contrato-diz-como-se-pede-uma-página) e [Uma página salta e limita](../06-queries-e-paginacao.md#uma-página-salta-e-limita).

<details>
<summary>Pista</summary>

Escreve primeiro os dez jogos pela ordem do contrato, numerados de 1 a 10. Cada pedido 200 é um bocado dessa lista, depois do filtro.

</details>

### Exercício 2: a ordem com desempate

a) Escreve a constante `ORDEM_DA_LISTA` do repository do clube, com a ordem do contrato.

b) Um colega escreveu `{ requisicoes: -1 }`, sem mais nada. Com três jogos por página, há um par de jogos em que um pode aparecer em duas páginas seguidas e o outro em nenhuma. Quais são, entre que páginas, e porquê?

c) No clube, o título pode desempatar. Que regra o permite? E se o clube deixasse de ter essa regra, que campo acrescentavas à ordem?

Rever: [A ordenação precisa de um desempate](../06-queries-e-paginacao.md#a-ordenação-precisa-de-um-desempate).

### Exercício 3: que índice serve a lista

Quase todos os pedidos à lista do clube trazem o `?genero=`. Com a consulta `Jogo.find({ genero: "Festa" }).explain("executionStats")`, o relatório diz que a base devolveu 3 jogos e leu 10.

a) Que campo indexas, e o que escreves no schema? Depois do índice, que dois números esperas do mesmo relatório? E com o filtro `{ genero: "Festa", disponivel: true }`, quantos jogos devolve a base, e quantos lê?

b) A regra dos títulos que não se repetem pode ficar também na base. O que escreves no schema, e o que passa a base a fazer, além de encontrar um jogo pelo título sem ler os outros?

c) Um colega propõe um índice em cada campo do jogo, "para ficar tudo rápido". Porque é que não se faz assim?

Rever: [Um índice poupa trabalho à base](../06-queries-e-paginacao.md#um-índice-poupa-trabalho-à-base).

## Escrever e corrigir código

Os exercícios 4 e 5 correm sem internet e sem pacotes: são funções de JavaScript que recebem e devolvem objetos. Cada um traz um ficheiro de experiência, que corre o teu código com vários casos, no terminal, dentro da pasta `ficha-06`.

### Exercício 4: os parâmetros da lista do clube

Cria o ficheiro `pesquisa.js` e escreve nele a função `lerPesquisa(query)`, exportada. Faz o que a `lerPesquisa` do guia faz, mas para os cinco parâmetros da lista do clube, com os tipos, os valores e os limites do contrato. Devolve `{ erro }`, com uma mensagem que diz qual é o parâmetro, ao primeiro problema, ou `{ pesquisa }`, com os valores lidos.

Ao lado dele, o `experimentar-pesquisa.js` corre a tua função com doze pedidos. Cria-o com este conteúdo:

```js check
// experimentar-pesquisa.js: experimenta a função lerPesquisa, do exercício 4.
// Corre-se na pasta ficha-06, com: node experimentar-pesquisa.js
import { lerPesquisa } from "./pesquisa.js";

// Cada objeto é o que um pedido podia trazer em req.query.
const pedidos = [
  {},
  { genero: "Festa", disponivel: "false" },
  { jogadores: "16", pagina: "2", limite: "6" },
  { jogadores: "0" },
  { jogadores: "17" },
  { genero: "festa" },
  { genero: "Construção" },
  { disponivel: "1" },
  { limite: "7" },
  { pagina: "" },
  { genero: ["Festa", "Puzzle"] },
  { ordem: "titulo" },
];

for (const query of pedidos) {
  console.log(JSON.stringify(query), "dá", JSON.stringify(lerPesquisa(query)));
}
```

Cada linha tem de dar o que o contrato pede para esse pedido. Umas dão um `erro`, que fala de um parâmetro, e outras a `pesquisa`.

Rever: [Cada parâmetro passa ao seu tipo](../06-queries-e-paginacao.md#cada-parâmetro-passa-ao-seu-tipo).

<details>
<summary>Pista</summary>

A função `paraInteiro` do guia 04 não está em nenhum ficheiro da pasta: copia-a para o `pesquisa.js`. A lista dos géneros também fica nesse ficheiro.

</details>

### Exercício 5: o filtro dos jogos

Cria o ficheiro `filtro.js` e escreve nele a função `construirFiltro(criterios)`, exportada. Recebe os critérios já verificados, com o `genero`, o `disponivel` e o `jogadores`, todos opcionais, e devolve o filtro do MongoDB que escolhe os jogos que o contrato pede.

O `experimentar-filtro.js` escreve o filtro que a tua função dá a cinco critérios. Cria-o com este conteúdo:

```js check
// experimentar-filtro.js: experimenta a função construirFiltro, do exercício 5.
// Corre-se na pasta ficha-06, com: node experimentar-filtro.js
import { construirFiltro } from "./filtro.js";

// Cada objeto são os critérios que o service passa ao repository.
const criterios = [
  {},
  { genero: "Puzzle" },
  { disponivel: false },
  { jogadores: 4 },
  { genero: "Festa", disponivel: true, jogadores: 6 },
];

for (const c of criterios) {
  console.log(JSON.stringify(c), "dá", JSON.stringify(construirFiltro(c)));
}
```

Confere à mão, com a tabela do cenário, que o filtro de `{ jogadores: 4 }` escolhe oito jogos: todos menos o Tetris e o Portal 2. Num comentário no fim do `filtro.js`, escreve que jogos escolhe o último filtro da lista, e porquê.

Rever: [O servidor constrói o filtro](../06-queries-e-paginacao.md#o-servidor-constrói-o-filtro).

### Exercício 6: encontra os erros

Há pelo menos um erro em cada um dos dois pedaços de código da `clube-api` que se seguem. Em cada alínea, o resto do código está certo. Para cada pedaço, escreve no `respostas-06.md` o que acontece, com o pedido que o mostra e a resposta que dá, a causa e a correção.

a) A função do service que devolve uma página:

```js
/**
 * Devolve uma página da lista dos jogos, com os que cumprem os critérios.
 * @param {object} pesquisa a pagina, o limite e os critérios opcionais, já verificados
 * @returns {Promise<object>} { pagina, limite, total, totalPaginas, jogos }
 */
export async function pesquisarJogos(pesquisa) {
  const criterios = {};
  if (pesquisa.genero !== undefined) {
    criterios.genero = pesquisa.genero;
  }
  if (pesquisa.disponivel !== undefined) {
    criterios.disponivel = pesquisa.disponivel;
  }
  if (pesquisa.jogadores !== undefined) {
    criterios.jogadores = pesquisa.jogadores;
  }
  const salto = pesquisa.pagina * pesquisa.limite;
  const jogos = await procurarJogos(criterios, salto, pesquisa.limite);
  const total = await contarJogos(criterios);
  return {
    pagina: pesquisa.pagina,
    limite: pesquisa.limite,
    total: total,
    totalPaginas: Math.floor(total / pesquisa.limite),
    jogos: jogos,
  };
}
```

b) A função do repository que conta os jogos:

```js
/**
 * Conta os jogos que cumprem os critérios, em todas as páginas.
 * @param {object} criterios com genero, disponivel e jogadores, todos opcionais e já verificados
 * @returns {Promise<number>} quantos jogos há, possivelmente 0
 */
export async function contarJogos(criterios) {
  const total = await Jogo.countDocuments({});
  return total;
}
```

Rever: [Uma página salta e limita](../06-queries-e-paginacao.md#uma-página-salta-e-limita) e [O total diz quantas páginas há](../06-queries-e-paginacao.md#o-total-diz-quantas-páginas-há).

<details>
<summary>Pista</summary>

Na alínea a), segue o pedido da página 1 com os dez jogos e confere com as tuas respostas do exercício 1. Na b), compara o total de dois pedidos diferentes.

</details>

## Desafios

### Desafio 1: a consulta da página

Escreve no `respostas-06.md` a função `procurarJogos(criterios, salto, limite)` do repository do clube, com a `construirFiltro` do exercício 5, a projeção da lista e a ordem do exercício 2. Junta-lhe a `contarJogos(criterios)`, já corrigida. Diz também porque é que as duas recebem o mesmo filtro, mas só uma recebe o salto e o limite.

### Desafio 2: em que página está um jogo

O clube quer pôr na página de cada jogo uma ligação "ver na lista", que abre a página da lista onde o jogo aparece, com três jogos por página. Para isso, a API tem de contar quantos jogos vêm antes dele na ordem do contrato. O MongoDB tem o operador `$or`, que recebe uma lista de condições e escolhe os documentos que cumprem pelo menos uma. O `$lt` também compara textos, pela mesma ordem do `sort`. Escreve o filtro que conta os jogos que vêm antes do Tetris, e a conta que dá a página dele. Confere com a tua lista do exercício 1.

### Desafio 3: o limite do clube

Há um erro nesta parte da `lerPesquisa` do clube, a que lê o limite, com `const LIMITE_MAXIMO = 6;` por cima. Escreve no `respostas-06.md` o pedido que o mostra, a causa e a correção.

```js
  if (query.limite !== undefined) {
    const limite = paraInteiro(query.limite);
    if (limite === null || limite < 1 || limite >= LIMITE_MAXIMO) {
      return { erro: `O parâmetro limite tem de ser um número inteiro de 1 a ${LIMITE_MAXIMO}` };
    }
    pesquisa.limite = limite;
  }
```

## Critérios de conclusão

- Os exercícios 1, 2, 3 e 6 estão respondidos no `respostas-06.md`, com o porquê de cada resposta.
- O `experimentar-pesquisa.js` corre, e cada uma das doze linhas dá o que o contrato pede para esse pedido.
- O `experimentar-filtro.js` corre, o filtro de `{ jogadores: 4 }` escolhe os oito jogos, e o `filtro.js` acaba com o comentário sobre o último filtro.
- No exercício 6, cada erro tem o pedido que o mostra, a causa e a correção.

![Rodapé](../../imagens/rodape.png)
