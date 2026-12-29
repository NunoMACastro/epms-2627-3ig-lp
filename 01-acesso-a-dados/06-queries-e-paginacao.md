![Cabeçalho](../imagens/cabecalho.png)

# Queries e paginação

Neste guia, a lista das atrações de um parque deixa de vir toda de uma vez e passa a chegar uma página de cada vez. O parque é o teu, num jogo de construir parques, como o RollerCoaster Tycoon. De cada atração guardam-se o nome, a categoria, quantas pessoas estão na fila, os lugares de uma volta e o preço. Vês como a API constrói o filtro a partir do pedido, ordena sem repetir atrações entre páginas e usa um índice para poupar trabalho à base.

Usa as consultas do tema 02, o parâmetro de pesquisa verificado no controller e o repository com o Mongoose. Rever: [As consultas no Atlas](02-modelo-documental-e-consultas-no-atlas.md#parte-2-as-consultas-no-atlas), [O controller verifica o pedido e escolhe a resposta](04-api-express-e-contratos.md#o-controller-verifica-o-pedido-e-escolhe-a-resposta) e [O repository troca o array pela base de dados](05-ligacao-segura-crud-e-regras-de-dominio.md#o-repository-troca-o-array-pela-base-de-dados). Para praticar: [laboratório](laboratorios/06-queries-e-paginacao-laboratorio.md) e [ficha de exercícios](exercicios/06-queries-e-paginacao-exercicios.md).

## Neste guia

1. [Parte 1: A pesquisa que o servidor constrói](#parte-1-a-pesquisa-que-o-servidor-constrói)
2. [Parte 2: Uma página de cada vez](#parte-2-uma-página-de-cada-vez)
3. [Parte 3: O índice](#parte-3-o-índice)
4. [Exemplo guiado: a lista das atrações, página a página](#exemplo-guiado-a-lista-das-atrações-página-a-página)

## Parte 1: A pesquisa que o servidor constrói

O teu parque tem oito atrações, que são os dados de todos os exemplos:

| Atração | Categoria | Fila | Lugares | Preço (cêntimos) |
| --- | --- | ---: | ---: | ---: |
| Montanha-russa Vertigem | Radical | 30 | 24 | 450 |
| Carrossel | Calma | 12 | 40 | 150 |
| Torre de queda | Radical | 0 | 12 | 380 |
| Roda gigante | Calma | 4 | 48 | 250 |
| Barco pirata | Radical | 18 | 36 | 300 |
| Comboio panorâmico | Calma | 22 | 20 | 200 |
| Casa assombrada | Terror | 9 | 6 | 320 |
| Mina abandonada | Terror | 2 | 8 | 280 |

A lista das atrações da API aceita dois filtros, a categoria e a fila máxima. Nesta parte, o contrato ganha as páginas e um filtro novo, e a API constrói o filtro do MongoDB sem nunca o copiar do pedido.

### O contrato diz como se pede uma página

O `GET /api/atracoes` devolve as atrações todas de uma vez. Com as oito do teu parque, não se nota. Mas imagina um site onde os jogadores partilham as atrações que construíram, com cinco mil na mesma coleção. Cada pedido levava cinco mil documentos da base ao browser, para alguém ver os primeiros vinte.

A solução é a de um motor de pesquisa: a lista chega aos bocados, e quem pede diz que bocado quer. A cada bocado chama-se **página**, e a dividir uma lista em páginas chama-se **paginação**. Quem pede diz o número da página e quantas atrações quer em cada uma.

Como sempre, primeiro muda o contrato. A lista ganha três parâmetros de pesquisa, além dos dois que já tinha:

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `categoria` | pesquisa | texto | não | `Radical`, `Calma` ou `Terror`, uma só vez; só aparecem as atrações dessa categoria |
| `filaMaxima` | pesquisa | inteiro | não | 0 ou mais; só aparecem as atrações com esse número de pessoas na fila, ou menos |
| `semFila` | pesquisa | booleano | não | `true`, só as atrações com a fila vazia, ou `false`, só as que têm gente na fila |
| `pagina` | pesquisa | inteiro | não | 1 ou mais; sem ele, 1 |
| `limite` | pesquisa | inteiro | não | de 1 a 20; sem ele, 4 |

A resposta deixa de ser uma lista e passa a ser um objeto, com a página e o que é preciso saber para pedir as outras:

```json
{ "pagina": 1, "limite": 4, "total": 8, "totalPaginas": 2, "atracoes": [ ...quatro atrações... ] }
```

O `pagina` e o `limite` repetem o que se pediu, já com os valores por omissão. O `total` diz quantas atrações cumprem os filtros, contando todas as páginas, e o `totalPaginas` quantas páginas há. Com a `pagina` e o `totalPaginas`, uma interface sabe se mostra o botão "Seguinte".

O contrato decide ainda quatro coisas que o código vai cumprir:

- Uma página depois da última responde 200, com a lista vazia, porque o pedido está bem feito e só não há atrações para mostrar.
- Uma pesquisa que nada encontra também responde 200: é uma lista vazia, e não um recurso que não existe.
- Um parâmetro com um valor fora da tabela, ou repetido, responde 400.
- Os parâmetros que a tabela não tem são ignorados.

A última regra é o contrário da do tema 05, em que um campo desconhecido no corpo de um `POST` se recusa. Um corpo mal lido grava dados errados na base, e uma pesquisa com um parâmetro a mais não estraga nada. Mas há um preço: quem escrever `?categria=Terror` recebe a lista inteira, sem aviso.

### O servidor constrói o filtro

Com o Mongoose, seria tentador escrever a lista numa só linha, com o `req.query` como filtro, porque os nomes dos parâmetros coincidem com os nomes dos campos:

```js
// Parece funcionar, mas o filtro passa a ser escrito por quem faz o pedido.
const atracoes = await Atracao.find(req.query);
```

Com `?categoria=Radical`, devolve as três atrações radicais. Mas quem escreve o filtro deixa de ser a API. Estes quatro pedidos mostram o que isso dá:

| Pedido | O que acontece |
| --- | --- |
| `?categoria=Radical` | as três atrações radicais, como se queria |
| `?fila=muita` | 500, e o terminal diz `Cast to Number failed for value "muita"`: o erro é de quem pediu, mas a resposta diz que o servidor falhou |
| `?lugares=24` | a Montanha-russa Vertigem: a API pesquisa por um campo que o contrato não oferece |
| `?categoria=Radical&categoria=Terror` | cinco atrações: o parâmetro repetido chega num array, e o Mongoose lê-o como "um destes" |

Três dos quatro responderam 200, como se estivesse tudo bem, e é isso que engana. O contrato deixou de mandar no que a API aceita, e qualquer campo do documento passou a ser pesquisável, também os que um dia não devam ser.

A regra é a do tema 04, agora com a base de dados por baixo: o servidor constrói o filtro. O controller lê só os parâmetros do contrato, verifica cada um e guarda os valores num objeto próprio, a `pesquisa`. Não os pode guardar no `req.query`: no Express 5, `req.query = pesquisa` dá erro. O repository recebe valores limpos e escreve, ele próprio, o filtro do MongoDB.

O parâmetro novo, o `semFila`, mostra porque é que o filtro não tem de ter os nomes do contrato. Não há nenhum campo `semFila` nas atrações. Quem pede fala a língua do parque, e o repository traduz para a língua do MongoDB:

```js
/**
 * Constrói o filtro do MongoDB a partir das condições de uma pesquisa.
 * @param {object} condicoes com categoria (texto), filaAte (número) e semFila
 *   (booleano), todos opcionais e já verificados
 * @returns {object} o filtro, vazio quando não há condições
 */
function construirFiltro(condicoes) {
  // O filtro é o mesmo que escreverias na barra do Atlas, construído aqui a
  // partir das condições. Nenhum valor do pedido entra nele sem ter sido verificado.
  const filtro = {};
  if (condicoes.categoria !== undefined) {
    filtro.categoria = condicoes.categoria;
  }
  // As condições da fila juntam-se num só objeto, como o intervalo de preços
  // do tema 02: { $gt: 0, $lte: 4 } quer dizer "mais de 0 e até 4".
  const fila = {};
  if (condicoes.filaAte !== undefined) {
    fila.$lte = condicoes.filaAte;
  }
  if (condicoes.semFila === true) {
    fila.$eq = 0;
  } else if (condicoes.semFila === false) {
    fila.$gt = 0;
  }
  if (Object.keys(fila).length > 0) {
    filtro.fila = fila;
  }
  return filtro;
}
```

Prevê o filtro que sai de `{ filaAte: 4, semFila: false }`.

É `{ fila: { $lte: 4, $gt: 0 } }`, as atrações com 1 a 4 pessoas na fila: a Roda gigante e a Mina abandonada. Os operadores `$lte` e `$gt` só aparecem neste ficheiro, escritos pela API. A função não tem `export`, porque só as funções do próprio repository a usam.

A tabela segue o pedido `?semFila=false&filaMaxima=4` pelas camadas:

| Onde | O que faz | O valor que sai |
| --- | --- | --- |
| o pedido | chega em texto | `"false"` e `"4"` |
| controller | lê só os parâmetros do contrato e verifica cada um | `{ semFila: false, filaMaxima: 4 }` |
| service | passa `filaMaxima` ao nome que o repository entende, como no tema 05 | `{ semFila: false, filaAte: 4 }` |
| repository | constrói o filtro, com os operadores do MongoDB | `{ fila: { $lte: 4, $gt: 0 } }` |

<details>
<summary>Para ires mais longe: o parâmetro que vira operador</summary>

O Express 5 lê `?fila[$lt]=5` como um parâmetro com o nome `fila[$lt]`, um texto esquisito que não chega a ser filtro de nada. O Express 4, que muitos tutoriais ainda usam, lia-o como `{ fila: { $lt: "5" } }`, e o mesmo acontece no Express 5 com o leitor `extended`, que se liga com `app.set("query parser", "extended")`. Aí, o `find(req.query)` recebia um operador escrito por quem fez o pedido, e era essa pessoa, e não a API, a decidir a pergunta feita à base. Com o filtro construído pelo servidor, um objeto destes nunca passa do controller, seja qual for o leitor, porque a leitura de cada parâmetro só aceita os textos que espera.

</details>

### Cada parâmetro passa ao seu tipo

Nos parâmetros de pesquisa, tudo chega em texto: o `?semFila=true` traz o texto `"true"`, e não o booleano `true`, e o `?pagina=2` traz `"2"`. O controller converte cada parâmetro para o tipo que o contrato diz. Se o valor não servir, responde 400 com uma mensagem que diz o que se esperava. Há três tipos nesta lista:

| Tipo | Como se converte | O que fica de fora |
| --- | --- | --- |
| inteiro | a `paraInteiro` do tema 04, e depois os limites | `""`, `"abc"`, `"1.5"`, um número fora dos limites, um array |
| booleano | compara-se o texto com `"true"` e com `"false"` | qualquer outro texto, como `"sim"`, `"True"` ou `""`, e um array |
| um valor de uma lista fechada | o `includes` da lista dos valores aceites | um texto que não está na lista, também com outra maiúscula, e um array |

O array é o do parâmetro repetido, como `?semFila=true&semFila=false`.

As categorias aceites são as do schema. Para não as escrever em dois sítios, passam para um ficheiro próprio, que o modelo e o controller importam:

```js
// src/categorias.js: as categorias das atrações do parque, escritas num só sítio.
// Usa-as o modelo, para recusar uma atração de outra categoria, e o controller,
// para recusar uma pesquisa por uma categoria que não existe.
export const CATEGORIAS = ["Radical", "Calma", "Terror"];
```

No modelo, a linha `const CATEGORIAS = [...]` dá lugar a `import { CATEGORIAS } from "../categorias.js";`. No controller, o mesmo `import` fica a seguir ao do service, e a leitura dos parâmetros fica numa função, como a do corpo do `POST`, no tema 05:

```js
// Os limites da paginação, do contrato. Sem o máximo, um pedido com
// ?limite=100000 obrigava a base a devolver as atrações todas de uma vez.
const LIMITE_POR_OMISSAO = 4;
const LIMITE_MAXIMO = 20;

/**
 * Lê os parâmetros de pesquisa da lista das atrações: só os do contrato,
 * cada um convertido para o seu tipo e verificado contra os seus limites.
 * Os parâmetros que o contrato não prevê ficam de fora, sem erro.
 * @param {object} query o req.query, com cada valor em texto, ou num array se vier repetido
 * @returns {object} { erro } com a mensagem do primeiro problema, ou { pesquisa } com os valores lidos
 */
function lerPesquisa(query) {
  // No Express 5, o req.query não se reatribui. Os valores verificados vão
  // para um objeto próprio, que já começa com a página e o limite por omissão.
  const pesquisa = { pagina: 1, limite: LIMITE_POR_OMISSAO };

  if (query.categoria !== undefined) {
    // O includes só dá true para um dos textos da lista. Um texto vazio, uma
    // categoria escrita de outra maneira ou um array (o parâmetro repetido)
    // ficam todos de fora.
    if (!CATEGORIAS.includes(query.categoria)) {
      return { erro: `O parâmetro categoria tem de ser uma destas: ${CATEGORIAS.join(", ")}` };
    }
    pesquisa.categoria = query.categoria;
  }

  if (query.filaMaxima !== undefined) {
    const filaMaxima = paraInteiro(query.filaMaxima);
    if (filaMaxima === null || filaMaxima < 0) {
      return { erro: "O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior" };
    }
    pesquisa.filaMaxima = filaMaxima;
  }

  if (query.semFila !== undefined) {
    // Nos parâmetros de pesquisa tudo chega em texto: "true" e "false" passam a booleano
    // aqui. Qualquer outro valor, como "sim", "" ou um array, é recusado.
    if (query.semFila === "true") {
      pesquisa.semFila = true;
    } else if (query.semFila === "false") {
      pesquisa.semFila = false;
    } else {
      return { erro: "O parâmetro semFila tem de ser true ou false" };
    }
  }

  if (query.pagina !== undefined) {
    const pagina = paraInteiro(query.pagina);
    if (pagina === null || pagina < 1) {
      return { erro: "O parâmetro pagina tem de ser um número inteiro, 1 ou maior" };
    }
    pesquisa.pagina = pagina;
  }

  if (query.limite !== undefined) {
    const limite = paraInteiro(query.limite);
    if (limite === null || limite < 1 || limite > LIMITE_MAXIMO) {
      return { erro: `O parâmetro limite tem de ser um número inteiro de 1 a ${LIMITE_MAXIMO}` };
    }
    pesquisa.limite = limite;
  }

  return { pesquisa: pesquisa };
}
```

Lê-se de cima para baixo: o objeto `pesquisa` começa com a página 1 e o limite 4, e cada `if` trata de um parâmetro do contrato, só se ele vier. Um parâmetro que falha faz a função devolver logo o `{ erro }`, e os seguintes já não se leem. Os parâmetros que não têm `if`, como o `?nome=`, nunca saem do `req.query`. A `paraInteiro` é a do tema 04, que já estava no controller.

Prevê: o que responde `?semFila=True`, com o T maiúsculo?

Responde 400, com `O parâmetro semFila tem de ser true ou false`. O `===` compara os textos letra a letra, e `"True"` não é `"true"`. O contrato diz `true` ou `false`, e a API cumpre-o à letra, como o MongoDB faz com `Terror` e `terror`.

## Parte 2: Uma página de cada vez

Com o filtro construído, falta a página: que campos leva cada atração, por que ordem vêm, que bocado da lista se devolve, e quantas páginas há ao todo.

### A lista leva só os campos que usa

Uma lista de atrações serve para escolher, e o detalhe de cada uma está no `GET /api/atracoes/:id`. Quem gere o parque quer ver, de relance, o nome, a categoria e a fila. O preço e os lugares, numa lista de cinco mil atrações, eram dados a viajar para nada.

É a **projeção** do tema 02, agora no código. No Mongoose, a projeção é o segundo argumento do `find`, com a mesma forma que tinha na barra do Atlas. No repository, fica numa constante, ao lado da função que a usa:

```js
// A projeção da lista: quem gere o parque quer ver o nome, a categoria e a
// fila. Os lugares e o preço ficam para o pedido de uma atração.
// O _id vem sempre, a não ser que se esconda, e a lista precisa dele: é por
// ele que se pede uma atração.
const CAMPOS_DA_LISTA = { nome: 1, categoria: 1, fila: 1 };
```

Com `Atracao.find(filtro, CAMPOS_DA_LISTA)`, cada atração da lista chega assim:

```json
{ "_id": "6ae50cc456457b28519e9056", "nome": "Torre de queda", "categoria": "Radical", "fila": 0 }
```

Os outros campos nem saem da base: a projeção viaja com a consulta, e o MongoDB devolve só estes. Quanto menos campos saem, menos dados viajam, e menos dados ficam expostos a quem pede. A regra do tema 02 continua a valer: numa projeção não se misturam `1` e `0`, a não ser o `_id: 0`.

### A ordenação precisa de um desempate

Uma lista paginada tem de ter uma ordem, para a página 2 continuar onde a página 1 acabou. No parque, queres as atrações por categoria. A primeira ideia é `{ categoria: 1 }`, mas há três atrações calmas, três radicais e duas de terror. Dentro de cada categoria, as atrações estão empatadas, e a ordenação não diz qual vem primeiro.

Entre documentos empatados, o MongoDB não promete ordem nenhuma. Com páginas, isso nota-se, porque cada página é um pedido à parte, e a base pode resolver os empates de outra maneira em cada um. Com as atrações ordenadas só pela categoria e quatro por página, as páginas podem sair assim:

| Página | Atrações |
| ---: | --- |
| 1 | Carrossel, Comboio panorâmico, Roda gigante, Montanha-russa Vertigem |
| 2 | Montanha-russa Vertigem, Barco pirata, Casa assombrada, Mina abandonada |

A Montanha-russa Vertigem aparece duas vezes, e a Torre de queda não aparece em nenhuma página. O programa não dá erro nenhum, e cada página, sozinha, parece certa. O engano só se vê quando se juntam as duas. Noutro computador, as páginas até podem sair certas, mas nada o garante.

A solução é um **desempate**: um último campo na ordenação, com um valor que nunca se repete. Com ele, deixa de haver empates, e a ordem passa a ser sempre a mesma. Para saber se um campo serve, pergunta-se se dois documentos podem ter lá o mesmo valor:

| Campo | Dois podem ter o mesmo? | Serve de desempate? |
| --- | --- | --- |
| `fila` | sim: a fila muda a toda a hora, e duas atrações podem ter 12 pessoas | não |
| `nome` | sim: hoje são todos diferentes, mas nada impede dois Carrosséis | não |
| `_id` | não: o MongoDB dá um a cada documento | sim |

No jogo Fechado na escola, serve o código da cena, porque a API recusa um código repetido. No parque, a ordem acaba no `_id`:

```js
// A ordem da lista: por categoria. Há várias atrações da mesma categoria, e
// entre elas a base não garante ordem nenhuma. O _id, que nunca se repete,
// desempata.
const ORDEM_DA_LISTA = { categoria: 1, _id: 1 };
```

A ordenação lê-se campo a campo: primeiro a categoria, e só entre as da mesma categoria o `_id`. Os `_id` que o Mongoose dá aos documentos do seed crescem pela ordem em que são inseridos. Por isso, na mesma categoria, as atrações vêm pela ordem do seed:

| Categoria | Atrações, por esta ordem |
| --- | --- |
| Calma | Carrossel, Roda gigante, Comboio panorâmico |
| Radical | Montanha-russa Vertigem, Torre de queda, Barco pirata |
| Terror | Casa assombrada, Mina abandonada |

<details>
<summary>Para ires mais longe: as maiúsculas e os acentos</summary>

Ordenar um texto no MongoDB compara os carateres pelo seu código, e não como um dicionário. As maiúsculas vêm antes das minúsculas, e uma letra acentuada vem depois do z: "Zebra" fica antes de "abelha", e "Água" depois de "Zebra". As categorias do parque começam todas por maiúscula e não têm acentos no início, e a ordem sai certa. Para ordenar como um dicionário português, o MongoDB tem as collations, uma opção da consulta que diz a língua das regras de comparação.

</details>

### Uma página salta e limita

Com a ordem fixa, uma página é um bocado da lista ordenada. Para a página 2, com 4 atrações por página, a base salta as 4 primeiras e devolve as 4 seguintes. No Mongoose, saltar é o **`skip`** e limitar é o `limit`, o mesmo limite da barra do Atlas, no tema 02. Os dois recebem um número, e o salto calcula-se a partir da página e do limite:

```text
salto = (pagina - 1) × limite
```

A página 1 salta 0, porque começa no início. Cada página seguinte salta mais um limite. A tabela segue a conta com 3 atrações por página, para as oito atrações pela ordem da lista:

| Página | Salto | Atrações devolvidas |
| ---: | ---: | --- |
| 1 | 0 | Carrossel, Roda gigante, Comboio panorâmico |
| 2 | 3 | Montanha-russa Vertigem, Torre de queda, Barco pirata |
| 3 | 6 | Casa assombrada, Mina abandonada |
| 4 | 9 | nenhuma |

A página 3 tem só duas, porque a lista acaba. A página 4 salta nove, mais do que a lista tem, e vem vazia, sem erro: é o 200 com a lista vazia do contrato.

No repository, a função da página junta o filtro, a projeção, a ordem, o salto e o limite. As constantes da projeção e da ordem estão por cima, no mesmo ficheiro:

```js
/**
 * Procura uma página da lista das atrações que cumprem as condições.
 * @param {object} condicoes com categoria, filaAte e semFila, todos opcionais e já verificados
 * @param {number} salto quantas atrações saltar, a contar do início da lista
 * @param {number} limite quantas atrações devolver, no máximo
 * @returns {Promise<object[]>} as atrações da página, só com os campos da lista, possivelmente nenhuma
 */
export async function procurarPagina(condicoes, salto, limite) {
  const filtro = construirFiltro(condicoes);
  // Como na barra do Atlas, primeiro ordena-se, depois salta-se e só no fim
  // se limita, seja qual for a ordem por que se escrevem.
  const atracoes = await Atracao.find(filtro, CAMPOS_DA_LISTA).sort(ORDEM_DA_LISTA).skip(salto).limit(limite);
  return atracoes;
}
```

Antes do `await`, o `find` devolve a consulta ainda por fazer. O `sort`, o `skip` e o `limit` acrescentam-lhe partes, encadeados um a seguir ao outro, e só o `await` a manda à base, num só pedido. Lá, as partes aplicam-se sempre por esta ordem:

```mermaid
flowchart LR
    C["coleção atracoes"] --> F["filtro"] --> O["ordenação"] --> S["salto: skip"] --> L["limite: limit"] --> P["projeção"] --> R["a página"]
```

É o caminho da consulta do tema 02, com o salto entre a ordenação e o limite. O filtro e a ordem vêm primeiro, e a projeção escolhe os campos no fim.

### O total diz quantas páginas há

A página traz no máximo 4 atrações, mas a interface precisa de saber quantas há ao todo, para mostrar "página 1 de 2". O número de atrações que vieram na página não serve: a página 1 traz 4, a página 2 traz 4, e o total é 8.

Para isso há o **`countDocuments`**, que conta os documentos que cumprem um filtro, sem os trazer. Recebe o mesmo filtro da página, sem o salto nem o limite, porque o total conta todas as páginas:

```js
/**
 * Conta as atrações que cumprem as condições, em todas as páginas.
 * @param {object} condicoes com categoria, filaAte e semFila, todos opcionais e já verificados
 * @returns {Promise<number>} quantas atrações há, possivelmente 0
 */
export async function contarAtracoes(condicoes) {
  const total = await Atracao.countDocuments(construirFiltro(condicoes));
  return total;
}
```

O número de páginas é o total a dividir pelo limite, arredondado para cima. Uma página com uma só atração continua a ser uma página. O `Math.ceil` do JavaScript arredonda para cima:

| Total | Limite | Total ÷ limite | Páginas |
| ---: | ---: | ---: | ---: |
| 8 | 4 | 2 | 2 |
| 8 | 3 | 2,67 | 3 |
| 1 | 4 | 0,25 | 1 |
| 0 | 4 | 0 | 0 |

No service, a função da lista faz as contas e junta as duas consultas na forma do contrato:

```js
/**
 * Devolve uma página da lista das atrações, com as que cumprem os filtros.
 * @param {object} pesquisa a pagina e o limite, inteiros já verificados pelo controller,
 *   e os filtros opcionais categoria (texto), filaMaxima (número) e semFila (booleano)
 * @returns {Promise<object>} { pagina, limite, total, totalPaginas, atracoes }, a forma do contrato
 */
export async function pesquisarAtracoes(pesquisa) {
  const condicoes = {};
  if (pesquisa.categoria !== undefined) {
    condicoes.categoria = pesquisa.categoria;
  }
  if (pesquisa.filaMaxima !== undefined) {
    // A fila máxima inclui o valor: com 4, entram as atrações com 4 pessoas na fila.
    condicoes.filaAte = pesquisa.filaMaxima;
  }
  if (pesquisa.semFila !== undefined) {
    condicoes.semFila = pesquisa.semFila;
  }
  // A página 1 salta 0 atrações, a página 2 salta as da página 1, e assim por diante.
  const salto = (pesquisa.pagina - 1) * pesquisa.limite;
  const atracoes = await procurarPagina(condicoes, salto, pesquisa.limite);
  const total = await contarAtracoes(condicoes);
  return {
    pagina: pesquisa.pagina,
    limite: pesquisa.limite,
    total: total,
    // O Math.ceil arredonda para cima: 8 atrações, 3 por página, dão 3 páginas,
    // e a última tem só duas. Sem atrações, dá 0 páginas.
    totalPaginas: Math.ceil(total / pesquisa.limite),
    atracoes: atracoes,
  };
}
```

A tabela segue o pedido `?pagina=2`, com as oito atrações e 4 por página:

| Passo | Quem | O que faz | O que sai |
| ---: | --- | --- | --- |
| 1 | controller | a `lerPesquisa` lê e verifica o pedido | `{ pagina: 2, limite: 4 }` |
| 2 | service | calcula o salto: (2 - 1) × 4 | `4` |
| 3 | repository | pede a página à base, com `skip(4)` e `limit(4)` | as últimas 4 atrações |
| 4 | repository | pede o total à base, com o `countDocuments` | `8` |
| 5 | service | calcula as páginas, 8 ÷ 4, e junta tudo na forma do contrato | `{ pagina: 2, limite: 4, total: 8, totalPaginas: 2, atracoes }` |

São duas consultas à base para um só pedido. É o preço de saber quantas páginas há.

## Parte 3: O índice

A lista filtra quase sempre pela categoria. Nesta parte vês quanto trabalho isso dá à base, e como se reduz.

### Um índice poupa trabalho à base

Para encontrar as atrações radicais, o MongoDB não sabe onde estão. Lê as oito atrações, uma a uma, e fica com as que têm a categoria `Radical`. Com oito, é instantâneo. Com as cinco mil do site, a base lia cinco mil documentos em cada pedido da lista, para devolver só as de uma categoria.

Um **índice** resolve isto. É uma lista à parte, que a base mantém, com os valores de um campo por ordem, e cada valor a apontar para os documentos que o têm. É como o índice remissivo no fim de um livro: para encontrar uma palavra, vais ao índice, e não lês o livro todo.

```mermaid
flowchart LR
    I["índice da categoria"] --> C["Calma"]
    I --> R["Radical"]
    I --> T["Terror"]
    R --> A1["Montanha-russa Vertigem"]
    R --> A2["Torre de queda"]
    R --> A3["Barco pirata"]
```

O índice da categoria tem os três valores por ordem, e cada um aponta para as suas atrações. Para as radicais, a base vai ao índice, encontra `Radical` e lê só as três atrações para onde ele aponta. As outras cinco nem são lidas.

No Mongoose, um índice pede-se no schema, no campo que as consultas usam:

```js
  categoria: {
    type: String,
    required: [true, "A categoria é obrigatória"],
    enum: { values: CATEGORIAS, message: "A categoria tem de ser Radical, Calma ou Terror" },
    // O index: true pede ao MongoDB um índice na categoria, porque a lista das
    // atrações filtra quase sempre por ela. Com o índice, a base encontra as
    // atrações de uma categoria sem ler as das outras.
    index: true,
  },
```

Quando a API se liga, o Mongoose pede à base os índices que o schema tem, e a base cria os que faltam. O `_id` já tem um índice desde o primeiro documento, criado pelo próprio MongoDB, e é por isso que o `findById` não lê a coleção toda. O `unique: true`, no lugar do `index: true`, pede um **índice único**: além de encontrar depressa, a base recusa um segundo documento com o mesmo valor.

Para ver a diferença, pede-se à base que conte o que leu, com o `explain("executionStats")` no fim da consulta. O script `src/medir-consulta.js` faz a consulta das atrações de uma categoria e escreve dois números do relatório:

```js
  // O Mongoose cria os índices do modelo quando se liga, sem esperar por eles.
  // O init devolve a promessa dessa criação: com o await, a medição só começa
  // depois de os índices existirem.
  await Atracao.init();
  // O explain não devolve as atrações: devolve o relatório de como a base as
  // procurou. Com "executionStats", o relatório traz os números da execução.
  const relatorio = await Atracao.find({ categoria: categoria }).explain("executionStats");
  const numeros = relatorio.executionStats;
  console.log(`Atrações devolvidas: ${numeros.nReturned}`);
  console.log(`Atrações lidas pela base: ${numeros.totalDocsExamined}`);
```

O script inteiro está no exemplo [parque-api-com-pesquisa](../exemplos/acesso-a-dados/parque-api-com-pesquisa/README.md). Liga-se como o seed, faz esta consulta e desliga-se. Corre-se com `node --env-file=.env src/medir-consulta.js Radical`. Enquanto o schema não tem o `index: true`, e a base não tem o índice, escreve:

```text
Ligada à base de dados parque-teste
Atrações devolvidas: 3
Atrações lidas pela base: 8
```

Com o `index: true` no schema, como na pasta do exemplo, o script pede o índice antes de medir, e escreve:

```text
Ligada à base de dados parque-teste
Atrações devolvidas: 3
Atrações lidas pela base: 3
```

A resposta é a mesma, e o trabalho não: a base deixou de ler as atrações das outras categorias. O índice não muda o resultado de nenhuma consulta, só o caminho até ele. E fica na base: tirar o `index: true` do schema não o apaga.

Um índice também custa. Cada atração que se cria, altera ou apaga obriga a base a acertar o índice, e o índice ocupa espaço. Por isso não se indexam todos os campos. Indexam-se os campos por onde as consultas frequentes procuram, como a categoria da lista das atrações, ou o código das cenas, no Fechado na escola.

## Exemplo guiado: a lista das atrações, página a página

O problema: queres ver as atrações do teu parque no browser, quatro de cada vez, com filtros por categoria e por fila. Queres também um botão para as que não têm ninguém à espera. A API devolve tudo de uma vez. O exemplo parte do [parque-api-com-crud](../exemplos/acesso-a-dados/parque-api-com-crud/README.md) e acaba no [parque-api-com-pesquisa](../exemplos/acesso-a-dados/parque-api-com-pesquisa/README.md), com o código das três partes do guia.

### Passo 1: o contrato

No `contrato-da-api.md`, a secção `GET /api/atracoes` passa a ter a tabela dos cinco parâmetros, a forma da página e os dois códigos, de [O contrato diz como se pede uma página](#o-contrato-diz-como-se-pede-uma-página). A tabela das respostas fica assim:

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | os parâmetros são válidos, mesmo que nenhuma atração os cumpra | a página |
| 400 | um parâmetro vem com um valor que não é válido, ou repetido | erro |

A decisão deste passo é o tamanho das páginas. Quatro por omissão dão duas páginas com as oito atrações do seed, o que chega para ver a paginação a funcionar. O máximo de 20 deixa uma interface pedir páginas maiores sem deixar ninguém pedir milhares de atrações de uma vez.

### Passo 2: em que camada fica cada parte

Antes de escrever, reparte-se o trabalho:

| O que é preciso | Porquê | Camada |
| --- | --- | --- |
| Ler os cinco parâmetros, cada um no seu tipo e nos seus limites | É a forma do pedido | Controller |
| Passar `filaMaxima` a `filaAte`, calcular o salto e o número de páginas | São contas, sem HTTP nem MongoDB | Service |
| Construir o filtro, com a projeção, a ordem, o salto e o limite, e contar | É a linguagem do MongoDB | Repository |
| As categorias aceites | Usam-nas o modelo e o controller | `src/categorias.js` |
| O índice da categoria | É uma instrução para a base, como as regras dos campos | Modelo |

### Passo 3: o código, ficheiro a ficheiro

O código é o das secções do guia, cada parte no seu ficheiro:

| Ficheiro | O que entra | Onde está |
| --- | --- | --- |
| `atracoes.controller.js` | as duas constantes dos limites e a `lerPesquisa` | [Cada parâmetro passa ao seu tipo](#cada-parâmetro-passa-ao-seu-tipo) |
| `atracoes.service.js` | a `pesquisarAtracoes`, no lugar da `listarAtracoes` | [O total diz quantas páginas há](#o-total-diz-quantas-páginas-há) |
| `atracoes.repository.js` | a `construirFiltro` | [O servidor constrói o filtro](#o-servidor-constrói-o-filtro) |
| `atracoes.repository.js` | a `CAMPOS_DA_LISTA` | [A lista leva só os campos que usa](#a-lista-leva-só-os-campos-que-usa) |
| `atracoes.repository.js` | a `ORDEM_DA_LISTA` | [A ordenação precisa de um desempate](#a-ordenação-precisa-de-um-desempate) |
| `atracoes.repository.js` | a `procurarPagina` | [Uma página salta e limita](#uma-página-salta-e-limita) |
| `atracoes.repository.js` | a `contarAtracoes` | [O total diz quantas páginas há](#o-total-diz-quantas-páginas-há) |
| `src/categorias.js` | a lista das categorias, que o modelo passa a importar | [Cada parâmetro passa ao seu tipo](#cada-parâmetro-passa-ao-seu-tipo) |

Os `import` acompanham a mudança. No controller, a `pesquisarAtracoes` substitui a `listarAtracoes`, e entra a lista das categorias. No service, a `procurarPagina` e a `contarAtracoes` juntam-se às funções que vêm do repository. Falta a função da rota, que fica curta, porque o trabalho está na `lerPesquisa`:

```js
/** GET /api/atracoes, com os parâmetros opcionais ?categoria=, ?filaMaxima=, ?semFila=, ?pagina= e ?limite= */
export async function listar(req, res) {
  const leitura = lerPesquisa(req.query);
  if (leitura.erro) {
    res.status(400).json({ erro: leitura.erro });
    return;
  }
  const resultado = await pesquisarAtracoes(leitura.pesquisa);
  res.json(resultado);
}
```

O `req.query` vai para a `lerPesquisa`, e o que segue para o service é a `pesquisa`. O controller não sabe que há um filtro do MongoDB, nem que há duas consultas.

A `procurarAtracoes`, que a lista das filas longas usa, também passa a construir o filtro com a `construirFiltro`. Continua a devolver todas as atrações, sem páginas. Com oito, chega; com cinco mil, também precisava delas.

Para ver a diferença, mede-se primeiro sem o índice. Cria-se o `src/medir-consulta.js` e corre-se antes de mexer no schema: deve dar 8 atrações lidas. Só depois o modelo ganha o `index: true` na categoria. Se a tua base já tiver o índice, de uma experiência anterior, o script dá logo 3.

### Passo 4: verificar

Com o seed corrido e a API ligada, faz no browser os pedidos que cobrem cada parâmetro e cada código. Antes de cada um, prevê a resposta com o contrato e com a tabela das oito atrações:

| Pedido | Código | Resposta |
| --- | --- | --- |
| `/api/atracoes` | 200 | página 1 de 2, `total` 8: Carrossel, Roda gigante, Comboio panorâmico, Montanha-russa Vertigem |
| `/api/atracoes?pagina=2` | 200 | Torre de queda, Barco pirata, Casa assombrada, Mina abandonada |
| `/api/atracoes?pagina=3` | 200 | `atracoes` vazia, `total` 8 |
| `/api/atracoes?limite=3&pagina=3` | 200 | Casa assombrada e Mina abandonada; `totalPaginas` 3 |
| `/api/atracoes?categoria=Calma&limite=2&pagina=2` | 200 | só o Comboio panorâmico; `total` 3, `totalPaginas` 2 |
| `/api/atracoes?semFila=true` | 200 | só a Torre de queda, com a fila a 0 |
| `/api/atracoes?semFila=false&filaMaxima=4` | 200 | Roda gigante e Mina abandonada |
| `/api/atracoes?nome=Carrossel` | 200 | a página 1, como sem o parâmetro: o `nome` é ignorado |
| `/api/atracoes?categoria=radical` | 400 | `{"erro":"O parâmetro categoria tem de ser uma destas: Radical, Calma, Terror"}` |
| `/api/atracoes?semFila=sim` | 400 | `{"erro":"O parâmetro semFila tem de ser true ou false"}` |
| `/api/atracoes?pagina=0` | 400 | `{"erro":"O parâmetro pagina tem de ser um número inteiro, 1 ou maior"}` |
| `/api/atracoes?limite=21` | 400 | `{"erro":"O parâmetro limite tem de ser um número inteiro de 1 a 20"}` |

Cada atração das respostas tem só o `_id`, o nome, a categoria e a fila. A lista das filas longas, `/api/atracoes/filas-longas`, continua a dar as três atrações com mais gente na fila do que lugares, com todos os campos.

Por fim, corre outra vez o `node --env-file=.env src/medir-consulta.js Radical`. Deve escrever a linha da base, `Atrações devolvidas: 3` e `Atrações lidas pela base: 3`, porque o índice da categoria já existe.

## Erros frequentes

### Todos os pedidos com semFila dão 400

Mesmo `?semFila=true` responde `O parâmetro semFila tem de ser true ou false`. O controller compara com o booleano, `query.semFila === true`, e não com o texto `"true"`. Do pedido só chegam textos, e o `===` nunca dá `true` entre um texto e um booleano. Os dois valores do `if` levam aspas.

### The comparison function must be either a function or undefined

A lista responde 500, e o terminal escreve esta mensagem a seguir a `Erro interno:`. O `sort` está depois do `await`, como em `const atracoes = await Atracao.find(filtro);` seguido de `atracoes.sort({ categoria: 1 })`. Depois do `await`, `atracoes` já é um array, e o `sort` de um array espera uma função de comparação, e não um objeto. A ordem tem de ir na consulta, antes do `await`: `await Atracao.find(filtro).sort(ORDEM_DA_LISTA)`. Assim, quem ordena é a base, antes de saltar e de limitar.

## Palavras novas deste guia

- Página: um bocado de uma lista, com um número máximo de elementos, que se pede pelo número dela.
- Paginação: dividir uma lista em páginas, para a devolver um bocado de cada vez.
- Desempate: o último campo de uma ordenação, com valores que nunca se repetem, para não haver documentos empatados.
- `skip`: na consulta, o número de documentos a saltar, a contar do início do resultado ordenado.
- `countDocuments`: conta os documentos que cumprem um filtro, sem os trazer da base.
- Índice: uma lista à parte, com os valores de um campo por ordem, que leva a base direita aos documentos que os têm.
- Índice único: um índice que também recusa dois documentos com o mesmo valor no campo.

## O que vem a seguir

O tema seguinte é Integração React e formulários, em que uma interface em React usa a API, com as páginas, os estados de carregamento e de erro, e um formulário.

## Para saber mais

- [Query: sort, skip e limit, no Mongoose](https://mongoosejs.com/docs/api/query.html#Query.prototype.sort()): os métodos que se encadeiam numa consulta, cada um com exemplos.
- [Model.countDocuments, no Mongoose](https://mongoosejs.com/docs/api/model.html#Model.countDocuments()): como se contam os documentos que cumprem um filtro.
- [A ordenação consistente, no MongoDB](https://www.mongodb.com/docs/manual/reference/method/cursor.sort/#sort-consistency): a página da documentação que diz que os empatados não têm ordem garantida, com um exemplo de páginas.
- [Índices, no MongoDB](https://www.mongodb.com/docs/manual/indexes/): o que é um índice, os tipos que há e quando ajudam.

![Rodapé](../imagens/rodape.png)
