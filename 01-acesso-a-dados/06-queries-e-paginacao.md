![Cabeçalho](../imagens/cabecalho.png)

# Queries e paginação

Neste guia, a lista dos artigos da papelaria deixa de vir toda de uma vez e passa a chegar uma página de cada vez. Vês como a API constrói o filtro a partir dos parâmetros do pedido e escolhe que campos devolve. Vês também como ordena sem repetir artigos entre páginas, e como um índice poupa trabalho à base.

Usa as consultas do tema 02, o parâmetro de pesquisa verificado no controller e o repository com o Mongoose. Rever: [As consultas no Atlas](02-modelo-documental-e-consultas-no-atlas.md#parte-2-as-consultas-no-atlas), [O controller verifica o pedido e escolhe a resposta](04-api-express-e-contratos.md#o-controller-verifica-o-pedido-e-escolhe-a-resposta) e [O repository troca o array pela base de dados](05-ligacao-segura-crud-e-regras-de-dominio.md#o-repository-troca-o-array-pela-base-de-dados). Para praticar: [laboratório](laboratorios/06-queries-e-paginacao-laboratorio.md) e [ficha de exercícios](exercicios/06-queries-e-paginacao-exercicios.md).

## Neste guia

1. [Parte 1: A pesquisa que o servidor constrói](#parte-1-a-pesquisa-que-o-servidor-constrói)
2. [Parte 2: Uma página de cada vez](#parte-2-uma-página-de-cada-vez)
3. [Parte 3: O índice](#parte-3-o-índice)
4. [Exemplo guiado: a lista dos artigos, página a página](#exemplo-guiado-a-lista-dos-artigos-página-a-página)

## Parte 1: A pesquisa que o servidor constrói

A lista dos artigos já aceitava dois filtros, a categoria e o stock máximo. Nesta parte, o contrato ganha as páginas e um filtro novo, e a API constrói o filtro do MongoDB sem nunca o copiar do pedido.

### O contrato diz como se pede uma página

O `GET /api/artigos` do tema anterior devolve os artigos todos de uma vez. Com os oito do seed, não se nota. Numa papelaria a sério, com cinco mil artigos, cada pedido levava cinco mil documentos da base ao browser, para alguém ver os primeiros vinte.

A solução é a de um motor de pesquisa: a lista chega aos bocados, e quem pede diz que bocado quer. A cada bocado chama-se **página**, e a dividir uma lista em páginas chama-se **paginação**. Quem pede diz o número da página e quantos artigos quer em cada uma.

Como sempre, primeiro muda o contrato. A lista ganha três parâmetros de pesquisa, além dos dois que já tinha:

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `categoria` | pesquisa | texto | não | `Papel`, `Escrita` ou `Desenho`, uma só vez; só aparecem os artigos dessa categoria |
| `stockMaximo` | pesquisa | inteiro | não | 0 ou mais; só aparecem os artigos com stock até esse valor, incluído |
| `esgotado` | pesquisa | booleano | não | `true`, só os artigos com stock 0, ou `false`, só os que têm stock |
| `pagina` | pesquisa | inteiro | não | 1 ou mais; sem ele, 1 |
| `limite` | pesquisa | inteiro | não | de 1 a 20; sem ele, 4 |

A resposta deixa de ser uma lista e passa a ser um objeto, com a página e o que é preciso saber para pedir as outras:

```json
{ "pagina": 1, "limite": 4, "total": 8, "totalPaginas": 2, "artigos": [ ...quatro artigos... ] }
```

O `pagina` e o `limite` repetem o que se pediu, já com os valores por omissão. O `total` diz quantos artigos cumprem os filtros, contando todas as páginas, e o `totalPaginas` quantas páginas há. Com estes dois números, uma interface sabe se mostra o botão "Seguinte".

O contrato decide ainda quatro coisas que o código vai cumprir. Uma página depois da última responde 200, com a lista vazia, porque o pedido está bem feito e só não há artigos para mostrar. Uma pesquisa que nada encontra também responde 200: é uma lista vazia, e não um recurso que não existe. Um parâmetro com um valor fora da tabela, ou repetido, responde 400. E os parâmetros que a tabela não tem são ignorados.

### O servidor constrói o filtro

Com o Mongoose, seria tentador escrever a lista numa só linha, com o `req.query` como filtro, porque os nomes dos parâmetros coincidem com os nomes dos campos:

```js
// Parece funcionar, mas o filtro passa a ser escrito por quem faz o pedido.
const artigos = await Artigo.find(req.query);
```

Com `?categoria=Papel`, devolve os três artigos de papel. Mas o filtro passa a ser escrito por quem faz o pedido, e não pela API. Estes quatro pedidos mostram o que isso dá:

| Pedido | O que acontece |
| --- | --- |
| `?categoria=Papel` | os três artigos de papel, como se queria |
| `?stock=muito` | 500, e o terminal diz `Cast to Number failed for value "muito"`: o erro é de quem pediu, mas a resposta diz que o servidor falhou |
| `?stockMinimo=5` | o caderno: a API pesquisa por um campo que o contrato não oferece |
| `?categoria=Papel&categoria=Desenho` | cinco artigos: o parâmetro repetido chega como lista, e o Mongoose lê-o como "um destes" |

Nenhum destes pedidos rebentou com a base, e é isso que engana. O contrato deixou de mandar no que a API aceita, e qualquer campo do documento passou a ser pesquisável, também os que um dia não devam ser.

A regra é a do tema 04, agora com a base de dados por baixo: o servidor constrói o filtro. O controller lê só os parâmetros do contrato, verifica cada um e guarda os valores num objeto próprio, a `pesquisa`. Não os pode guardar no `req.query`: no Express 5, `req.query = pesquisa` dá erro. O repository recebe valores limpos e escreve, ele próprio, o filtro do MongoDB.

O parâmetro novo, o `esgotado`, mostra porque é que o filtro não tem de ter os nomes do contrato. Não há nenhum campo `esgotado` nos artigos. Quem pede fala a língua da papelaria, e o repository traduz para a língua do MongoDB:

```js
/**
 * Constrói o filtro do MongoDB a partir das condições de uma pesquisa.
 * @param {object} condicoes com categoria (texto), stockAte (número) e esgotado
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
  // As condições do stock juntam-se num só objeto, como o intervalo de preços
  // do tema 02: { $gt: 0, $lte: 4 } quer dizer "mais de 0 e até 4".
  const stock = {};
  if (condicoes.stockAte !== undefined) {
    stock.$lte = condicoes.stockAte;
  }
  if (condicoes.esgotado === true) {
    stock.$eq = 0;
  } else if (condicoes.esgotado === false) {
    stock.$gt = 0;
  }
  if (Object.keys(stock).length > 0) {
    filtro.stock = stock;
  }
  return filtro;
}
```

Prevê o filtro que sai de `{ stockAte: 4, esgotado: false }`.

É `{ stock: { $lte: 4, $gt: 0 } }`, os artigos com 1 a 4 unidades: o compasso, a esferográfica e a resma. Os operadores `$lte` e `$gt` só aparecem neste ficheiro, escritos pela API. A função não tem `export`, porque só as funções do próprio repository a usam.

O diagrama mostra por onde passa um pedido, e quem escreve o quê:

```mermaid
flowchart LR
    P["?esgotado=false&stockMaximo=4<br/>(textos)"] --> C["controller<br/>lê e verifica"]
    C --> S["service<br/>{ esgotado: false, stockAte: 4 }"]
    S --> R["repository<br/>constrói o filtro"]
    R --> M["MongoDB<br/>{ stock: { $lte: 4, $gt: 0 } }"]
```

Do pedido chegam textos, e só os do contrato passam do controller. O service muda o nome `stockMaximo` para o `stockAte` do repository, como no tema 05. E só o repository escreve o filtro com os operadores do MongoDB.

<details>
<summary>Para ires mais longe: o parâmetro que vira operador</summary>

O Express 5 lê `?stock[$lt]=5` como um parâmetro com o nome `stock[$lt]`, um texto esquisito que não chega a ser filtro de nada. O Express 4, que muitos tutoriais ainda usam, lia-o como `{ stock: { $lt: "5" } }`, e o mesmo acontece no Express 5 com o leitor `extended`, que se liga com `app.set("query parser", "extended")`. Aí, o `find(req.query)` recebia um operador escrito por quem fez o pedido, e era essa pessoa, e não a API, a decidir a pergunta feita à base. Com o filtro construído pelo servidor, um objeto destes nunca passa do controller, seja qual for o leitor, porque a leitura de cada parâmetro só aceita os textos que espera.

</details>

### Cada parâmetro passa ao seu tipo

Nos parâmetros de pesquisa, tudo chega em texto: o `?esgotado=true` traz o texto `"true"`, e não o booleano `true`, e o `?pagina=2` traz `"2"`. O controller converte cada parâmetro para o tipo que o contrato diz. Se o valor não servir, responde 400 com uma mensagem que diz o que se esperava. Há três tipos nesta lista:

| Tipo | Como se converte | O que fica de fora |
| --- | --- | --- |
| inteiro | a `paraInteiro` do tema 04, e depois os limites | `""`, `"abc"`, `"1.5"`, um número fora dos limites, uma lista |
| booleano | compara-se o texto com `"true"` e com `"false"` | qualquer outro texto, como `"sim"`, `"True"` ou `""`, e uma lista |
| um valor de uma lista fechada | o `includes` da lista dos valores aceites | um texto que não está na lista, também com outra maiúscula, e uma lista |

As categorias aceites são as do schema. Para não as escrever em dois sítios, passam para um ficheiro próprio, que o modelo e o controller importam:

```js
// src/categorias.js: as categorias que a papelaria vende, escritas num só sítio.
// Usa-as o modelo, para recusar um artigo de outra categoria, e o controller,
// para recusar uma pesquisa por uma categoria que não existe.
export const CATEGORIAS = ["Papel", "Escrita", "Desenho"];
```

No modelo, a linha `const CATEGORIAS = [...]` dá lugar a `import { CATEGORIAS } from "../categorias.js";`. No controller, o mesmo `import` fica a seguir ao do service, e a leitura dos parâmetros fica numa função, como a `lerCamposDoArtigo` do tema 05:

```js
// Os limites da paginação, do contrato. Sem o máximo, um pedido com
// ?limite=100000 obrigava a base a devolver os artigos todos de uma vez.
const LIMITE_POR_OMISSAO = 4;
const LIMITE_MAXIMO = 20;

/**
 * Lê os parâmetros de pesquisa da lista dos artigos: só os do contrato,
 * cada um convertido para o seu tipo e verificado contra os seus limites.
 * Os parâmetros que o contrato não prevê ficam de fora, sem erro.
 * @param {object} query o req.query, com cada valor em texto, ou numa lista se vier repetido
 * @returns {object} { erro } com a mensagem do primeiro problema, ou { pesquisa } com os valores lidos
 */
function lerPesquisa(query) {
  // No Express 5, o req.query não se reatribui. Os valores verificados vão
  // para um objeto próprio, que já começa com a página e o limite por omissão.
  const pesquisa = { pagina: 1, limite: LIMITE_POR_OMISSAO };

  if (query.categoria !== undefined) {
    // O includes só dá true para um dos textos da lista. Um texto vazio, uma
    // categoria escrita de outra maneira ou uma lista (o parâmetro repetido)
    // ficam todos de fora.
    if (!CATEGORIAS.includes(query.categoria)) {
      return { erro: `O parâmetro categoria tem de ser uma destas: ${CATEGORIAS.join(", ")}` };
    }
    pesquisa.categoria = query.categoria;
  }

  if (query.stockMaximo !== undefined) {
    const stockMaximo = paraInteiro(query.stockMaximo);
    if (stockMaximo === null || stockMaximo < 0) {
      return { erro: "O parâmetro stockMaximo tem de ser um número inteiro, zero ou maior" };
    }
    pesquisa.stockMaximo = stockMaximo;
  }

  if (query.esgotado !== undefined) {
    // Nos parâmetros de pesquisa tudo chega em texto: "true" e "false" passam a booleano
    // aqui. Qualquer outro valor, como "sim", "" ou uma lista, é recusado.
    if (query.esgotado === "true") {
      pesquisa.esgotado = true;
    } else if (query.esgotado === "false") {
      pesquisa.esgotado = false;
    } else {
      return { erro: "O parâmetro esgotado tem de ser true ou false" };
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

Prevê: o que responde `?esgotado=True`, com o T maiúsculo?

Responde 400, com `O parâmetro esgotado tem de ser true ou false`. O `===` compara os textos letra a letra, e `"True"` não é `"true"`. O contrato diz `true` ou `false`, e a API cumpre-o à letra, como o MongoDB faz com `Papel` e `papel`.

## Parte 2: Uma página de cada vez

Com o filtro construído, falta a página: que campos leva cada artigo, por que ordem vêm, que bocado da lista se devolve, e quantas páginas há ao todo.

### A lista leva só os campos que usa

Uma lista de artigos serve para escolher, e o detalhe de cada um está no `GET /api/artigos/:id`. Quem repõe as prateleiras precisa do nome, da categoria e do stock. O preço e o stock mínimo, numa lista de cinco mil artigos, eram dados a viajar para nada.

É a **projeção** do tema 02, agora no código. No Mongoose, a projeção é o segundo argumento do `find`, com a mesma forma que tinha na barra do Atlas. No repository, fica numa constante, ao lado da função que a usa:

```js
// A projeção da lista: quem repõe as prateleiras precisa do nome, da categoria
// e do stock. O preço e o stock mínimo ficam para o pedido de um artigo.
// O _id vem sempre, a não ser que se esconda, e a lista precisa dele: é por
// ele que se pede um artigo.
const CAMPOS_DA_LISTA = { nome: 1, categoria: 1, stock: 1 };
```

Com `Artigo.find(filtro, CAMPOS_DA_LISTA)`, cada artigo da lista chega assim:

```json
{ "_id": "6ae50cc456457b28519e9056", "nome": "Bloco de notas A5", "categoria": "Papel", "stock": 0 }
```

Os outros campos nem saem da base: a projeção viaja com a consulta, e o MongoDB devolve só estes. Quanto menos campos saem, menos dados viajam, e menos dados ficam expostos a quem pede. A regra do tema 02 continua a valer: numa projeção não se misturam `1` e `0`, a não ser o `_id: 0`.

### A ordenação precisa de um desempate

Uma lista paginada tem de ter uma ordem, para a página 2 continuar onde a página 1 acabou. A papelaria quer os artigos por categoria. A primeira ideia é `{ categoria: 1 }`, mas há três artigos de papel, três de escrita e dois de desenho. Dentro de cada categoria, os artigos estão empatados, e a ordenação não diz quem vem primeiro.

Entre documentos empatados, o MongoDB não promete ordem nenhuma. Pode até dar uma ordem diferente de um pedido para o outro, e com páginas isso nota-se. Com poucos documentos, a ordem pode até parecer certa. No jogo Fechado na escola, o dos laboratórios, já não parece. Cada cena do jogo tem um código, como `corredor`, e o campo `final`, que é `true` nas quatro cenas que acabam a partida e `false` nas outras sete. Com as cenas ordenadas só pelo `final` e cinco por página, as páginas podem sair assim:

| Página | Cenas |
| ---: | --- |
| 1 | `corredor`, `porta-principal`, `inicio`, `carregador`, `secretaria` |
| 2 | `inicio`, `secretaria`, `fim-ronda`, `fim-alarme`, `fim-telhado` |
| 3 | `fim-ginasio` |

A `inicio` e a `secretaria` aparecem duas vezes, e a `escadas` e a `sala-12` não aparecem em nenhuma página. Cada página é um pedido à parte, e a base resolveu os empates de outra maneira em cada um. Ninguém se engana no código, e o erro só se vê quando se juntam as páginas.

A solução é um **desempate**: um último campo na ordenação, com um valor que nunca se repete. Com ele, deixa de haver empates, e a ordem passa a ser sempre a mesma. Na papelaria, o nome não serve, porque nada impede dois artigos com o mesmo nome. O `_id` serve sempre, porque não há dois documentos com o mesmo:

```js
// A ordem da lista: por categoria. Há vários artigos da mesma categoria, e
// entre eles a base não garante ordem nenhuma. O _id, que nunca se repete,
// desempata.
const ORDEM_DA_LISTA = { categoria: 1, _id: 1 };
```

A ordenação lê-se campo a campo: primeiro a categoria, e só entre os da mesma categoria o `_id`. No jogo, o desempate é o código da cena, que também não se repete. Os `_id` que o Mongoose dá aos documentos do seed crescem pela ordem em que são inseridos. Por isso, na mesma categoria, os artigos vêm pela ordem do seed:

| Categoria | Artigos, por esta ordem |
| --- | --- |
| Desenho | Régua de 30 cm, Compasso escolar |
| Escrita | Esferográfica azul, Lápis HB, Marcador fluorescente |
| Papel | Caderno A4 quadriculado, Bloco de notas A5, Resma de papel A4 |

<details>
<summary>Para ires mais longe: as maiúsculas e os acentos</summary>

Ordenar um texto no MongoDB compara os carateres pelo seu código, e não como um dicionário. As maiúsculas vêm antes das minúsculas, e uma letra acentuada vem depois do z: "Zebra" fica antes de "abelha", e "Água" depois de "Zebra". As categorias da papelaria começam todas por maiúscula e não têm acentos no início, e a ordem sai certa. Para ordenar como um dicionário português, o MongoDB tem as collations, uma opção da consulta que diz a língua das regras de comparação.

</details>

### Uma página salta e limita

Com a ordem fixa, uma página é um bocado da lista ordenada. Para a página 2, com 4 artigos por página, a base salta os 4 primeiros e devolve os 4 seguintes. No Mongoose, saltar é o **`skip`** e limitar é o `limit`, o mesmo limite da barra do Atlas, no tema 02. Os dois recebem um número, e o salto calcula-se a partir da página e do limite:

```text
salto = (pagina - 1) × limite
```

A página 1 salta 0, porque começa no início. Cada página seguinte salta mais um limite. A tabela segue a conta com 3 artigos por página, para os oito artigos pela ordem da lista:

| Página | Salto | Artigos devolvidos |
| ---: | ---: | --- |
| 1 | 0 | Régua de 30 cm, Compasso escolar, Esferográfica azul |
| 2 | 3 | Lápis HB, Marcador fluorescente, Caderno A4 quadriculado |
| 3 | 6 | Bloco de notas A5, Resma de papel A4 |
| 4 | 9 | nenhum |

A página 3 tem só dois, porque a lista acaba. A página 4 salta nove, mais do que a lista tem, e vem vazia, sem erro: é o 200 com a lista vazia do contrato.

No repository, a função da página junta o filtro, a projeção, a ordem, o salto e o limite. As constantes da projeção e da ordem estão por cima, no mesmo ficheiro:

```js
/**
 * Procura uma página da lista dos artigos que cumprem as condições.
 * @param {object} condicoes com categoria, stockAte e esgotado, todos opcionais e já verificados
 * @param {number} salto quantos artigos saltar, a contar do início da lista
 * @param {number} limite quantos artigos devolver, no máximo
 * @returns {Promise<object[]>} os artigos da página, só com os campos da lista, possivelmente nenhum
 */
export async function procurarPagina(condicoes, salto, limite) {
  const filtro = construirFiltro(condicoes);
  // Como na barra do Atlas, primeiro ordena-se, depois salta-se e só no fim
  // se limita, seja qual for a ordem por que se escrevem.
  const artigos = await Artigo.find(filtro, CAMPOS_DA_LISTA).sort(ORDEM_DA_LISTA).skip(salto).limit(limite);
  return artigos;
}
```

Antes do `await`, o `find` devolve a consulta ainda por fazer. O `sort`, o `skip` e o `limit` acrescentam-lhe partes, encadeados um a seguir ao outro, e só o `await` a manda à base, num só pedido. Lá, as partes aplicam-se sempre por esta ordem:

```mermaid
flowchart LR
    C["coleção artigos"] --> F["filtro"] --> O["ordenação"] --> S["salto: skip"] --> L["limite: limit"] --> P["projeção"] --> R["a página"]
```

É o caminho da consulta do tema 02, com o salto entre a ordenação e o limite. Primeiro escolhem-se os artigos e ordenam-se todos. Só depois se salta e se limita, e no fim a projeção escolhe os campos de cada um.

O máximo do limite fica no controller, com os outros limites dos parâmetros, porque é a forma do pedido. A conta do salto fica no service: não tem nada de HTTP nem de MongoDB.

### O total diz quantas páginas há

A página traz no máximo 4 artigos, mas a interface precisa de saber quantos há ao todo, para mostrar "página 1 de 2". O número de artigos que vieram na página não serve: na última página, ou com poucos resultados, é menor do que o total.

Para isso há o **`countDocuments`**, que conta os documentos que cumprem um filtro, sem os trazer. Recebe o mesmo filtro da página, sem o salto nem o limite, porque o total conta todas as páginas:

```js
/**
 * Conta os artigos que cumprem as condições, em todas as páginas.
 * @param {object} condicoes com categoria, stockAte e esgotado, todos opcionais e já verificados
 * @returns {Promise<number>} quantos artigos há, possivelmente 0
 */
export async function contarArtigos(condicoes) {
  const total = await Artigo.countDocuments(construirFiltro(condicoes));
  return total;
}
```

O número de páginas é o total a dividir pelo limite, arredondado para cima. Uma página com um só artigo continua a ser uma página. O `Math.ceil` do JavaScript arredonda para cima:

| Total | Limite | Total ÷ limite | Páginas |
| ---: | ---: | ---: | ---: |
| 8 | 4 | 2 | 2 |
| 8 | 3 | 2,67 | 3 |
| 1 | 4 | 0,25 | 1 |
| 0 | 4 | 0 | 0 |

No service, a função da lista faz as contas e junta as duas consultas na forma do contrato:

```js
/**
 * Devolve uma página da lista dos artigos, com os que cumprem os filtros.
 * @param {object} pesquisa a pagina e o limite, inteiros já verificados pelo controller,
 *   e os filtros opcionais categoria (texto), stockMaximo (número) e esgotado (booleano)
 * @returns {Promise<object>} { pagina, limite, total, totalPaginas, artigos }, a forma do contrato
 */
export async function pesquisarArtigos(pesquisa) {
  const condicoes = {};
  if (pesquisa.categoria !== undefined) {
    condicoes.categoria = pesquisa.categoria;
  }
  if (pesquisa.stockMaximo !== undefined) {
    // O stock máximo inclui o valor: com 4, entram os artigos com stock 4.
    condicoes.stockAte = pesquisa.stockMaximo;
  }
  if (pesquisa.esgotado !== undefined) {
    condicoes.esgotado = pesquisa.esgotado;
  }
  // A página 1 salta 0 artigos, a página 2 salta os da página 1, e assim por diante.
  const salto = (pesquisa.pagina - 1) * pesquisa.limite;
  const artigos = await procurarPagina(condicoes, salto, pesquisa.limite);
  const total = await contarArtigos(condicoes);
  return {
    pagina: pesquisa.pagina,
    limite: pesquisa.limite,
    total: total,
    // O Math.ceil arredonda para cima: 8 artigos, 3 por página, dão 3 páginas,
    // e a última tem só dois. Sem artigos, dá 0 páginas.
    totalPaginas: Math.ceil(total / pesquisa.limite),
    artigos: artigos,
  };
}
```

O diagrama segue o pedido `?pagina=2` pelas camadas, com os oito artigos e 4 por página:

```mermaid
sequenceDiagram
    participant C as controller
    participant S as service
    participant R as repository
    participant BD as MongoDB
    C->>C: lerPesquisa: { pagina: 2, limite: 4 }
    C->>S: pesquisarArtigos(pesquisa)
    S->>S: salto = (2 - 1) × 4 = 4
    S->>R: procurarPagina(condicoes, 4, 4)
    R->>BD: find().sort().skip(4).limit(4)
    BD-->>R: 4 artigos
    S->>R: contarArtigos(condicoes)
    R->>BD: countDocuments(filtro)
    BD-->>R: 8
    S-->>C: { pagina: 2, limite: 4, total: 8, totalPaginas: 2, artigos }
```

O controller lê e verifica o pedido, e o service faz a conta do salto. O repository faz duas consultas à base, uma para a página e outra para o total, e o service junta as respostas na forma do contrato. As duas consultas são o preço de saber quantas páginas há.

## Parte 3: O índice

A lista filtra quase sempre pela categoria. Nesta parte vês quanto trabalho isso dá à base, e como se reduz.

### Um índice poupa trabalho à base

Para encontrar os artigos de papel, o MongoDB não sabe onde estão. Lê os oito artigos, um a um, e fica com os que têm a categoria `Papel`. Com oito artigos, é instantâneo. Com cinco mil, a base lia cinco mil documentos em cada pedido da lista, para devolver talvez duzentos.

Um **índice** resolve isto. É uma lista à parte, que a base mantém, com os valores de um campo por ordem, e cada valor a apontar para os documentos que o têm. É como o índice remissivo no fim de um livro: para encontrar uma palavra, vais ao índice, e não lês o livro todo.

```mermaid
flowchart LR
    I["índice da categoria"] --> D["Desenho"]
    I --> E["Escrita"]
    I --> P["Papel"]
    P --> A1["Caderno A4 quadriculado"]
    P --> A2["Bloco de notas A5"]
    P --> A3["Resma de papel A4"]
```

O índice da categoria tem os três valores por ordem, e cada um aponta para os seus artigos. Para os de papel, a base vai ao índice, encontra `Papel` e lê só os três artigos para onde ele aponta. Os outros cinco nem são lidos.

No Mongoose, um índice pede-se no schema, no campo que as consultas usam:

```js
  categoria: {
    type: String,
    required: [true, "A categoria é obrigatória"],
    enum: { values: CATEGORIAS, message: "A categoria tem de ser Papel, Escrita ou Desenho" },
    // O index: true pede ao MongoDB um índice na categoria, porque a lista dos
    // artigos filtra quase sempre por ela. Com o índice, a base encontra os
    // artigos de uma categoria sem ler os das outras.
    index: true,
  },
```

Quando a API se liga, o Mongoose pede à base os índices que o schema tem, e a base cria os que faltam. O `_id` já tem um índice desde o primeiro documento, criado pelo próprio MongoDB, e é por isso que o `findById` não lê a coleção toda. O `unique: true`, no lugar do `index: true`, pede um **índice único**: além de encontrar depressa, a base recusa um segundo documento com o mesmo valor.

Para ver a diferença, pede-se à base que conte o que leu, com o `explain("executionStats")` no fim da consulta. O script `src/medir-consulta.js` faz a consulta dos artigos de uma categoria e escreve dois números do relatório:

```js
  // O Mongoose cria os índices do modelo quando se liga, sem esperar por eles.
  // O init devolve a promessa dessa criação: com o await, a medição só começa
  // depois de os índices existirem.
  await Artigo.init();
  // O explain não devolve os artigos: devolve o relatório de como a base os
  // procurou. Com "executionStats", o relatório traz os números da execução.
  const relatorio = await Artigo.find({ categoria: categoria }).explain("executionStats");
  const numeros = relatorio.executionStats;
  console.log(`Artigos devolvidos: ${numeros.nReturned}`);
  console.log(`Artigos lidos pela base: ${numeros.totalDocsExamined}`);
```

O script inteiro está no exemplo [papelaria-api-com-pesquisa](../exemplos/acesso-a-dados/papelaria-api-com-pesquisa/README.md). Liga-se como o seed, faz esta consulta e desliga-se. Corre-se com `node --env-file=.env src/medir-consulta.js Papel`. Numa base sem o índice da categoria, escreve:

```text
Ligada à base de dados papelaria-teste
Artigos devolvidos: 3
Artigos lidos pela base: 8
```

Com o `index: true` no schema, o script pede o índice antes de medir, e escreve:

```text
Ligada à base de dados papelaria-teste
Artigos devolvidos: 3
Artigos lidos pela base: 3
```

A resposta é a mesma, e o trabalho não: a base deixou de ler os artigos das outras categorias. O índice não muda o resultado de nenhuma consulta, só o caminho até ele. E fica na base: tirar o `index: true` do schema não o apaga.

Um índice também custa. Cada artigo que se cria, altera ou apaga obriga a base a acertar o índice, e o índice ocupa espaço. Por isso não se indexam todos os campos. Indexam-se os campos por onde as consultas frequentes procuram, como a categoria da lista, ou o código pelo qual o jogo pede cada cena.

## Exemplo guiado: a lista dos artigos, página a página

O problema: a interface da papelaria vai mostrar os artigos em páginas de quatro, com filtros por categoria e por stock, e um botão para os esgotados. A API do tema 05 devolve tudo de uma vez. O exemplo parte do [papelaria-api-com-crud](../exemplos/acesso-a-dados/papelaria-api-com-crud/README.md) e acaba no [papelaria-api-com-pesquisa](../exemplos/acesso-a-dados/papelaria-api-com-pesquisa/README.md), com o código das três partes do guia.

### Passo 1: o contrato

No `contrato-da-api.md`, a secção `GET /api/artigos` passa a ter a tabela dos cinco parâmetros, a forma da página e os dois códigos, de [O contrato diz como se pede uma página](#o-contrato-diz-como-se-pede-uma-página). A tabela das respostas fica assim:

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | os parâmetros são válidos, mesmo que nenhum artigo os cumpra | a página |
| 400 | um parâmetro vem com um valor que não é válido, ou repetido | erro |

A decisão deste passo é o tamanho das páginas. Quatro por omissão dão duas páginas com os oito artigos do seed, o que chega para ver a paginação a funcionar. O máximo de 20 deixa uma interface pedir páginas maiores sem deixar ninguém pedir a lista toda.

### Passo 2: em que camada fica cada parte

Antes de escrever, reparte-se o trabalho:

| O que é preciso | Porquê | Camada |
| --- | --- | --- |
| Ler os cinco parâmetros, cada um no seu tipo e nos seus limites | É a forma do pedido | Controller |
| Passar `stockMaximo` a `stockAte`, calcular o salto e o número de páginas | São contas, sem HTTP nem MongoDB | Service |
| Construir o filtro, com a projeção, a ordem, o salto e o limite, e contar | É a linguagem do MongoDB | Repository |
| As categorias aceites | Usam-nas o modelo e o controller | `src/categorias.js` |
| O índice da categoria | É uma instrução para a base, como as regras dos campos | Modelo |

A `procurarArtigos`, que a lista dos artigos a encomendar usa, também passa a construir o filtro com a `construirFiltro`, e continua a devolver todos os artigos, sem páginas. Essa lista é pequena e não precisa delas.

### Passo 3: o controller

No `artigos.controller.js`, entram as constantes e a `lerPesquisa`, de [Cada parâmetro passa ao seu tipo](#cada-parâmetro-passa-ao-seu-tipo), e o `import` muda da `listarArtigos` para a `pesquisarArtigos`. A função da rota fica curta, porque o trabalho está na `lerPesquisa`:

```js
/** GET /api/artigos, com os parâmetros opcionais ?categoria=, ?stockMaximo=, ?esgotado=, ?pagina= e ?limite= */
export async function listar(req, res) {
  const leitura = lerPesquisa(req.query);
  if (leitura.erro) {
    res.status(400).json({ erro: leitura.erro });
    return;
  }
  const pagina = await pesquisarArtigos(leitura.pesquisa);
  res.json(pagina);
}
```

O `req.query` vai para a `lerPesquisa`, e o que segue para o service é a `pesquisa`. O controller não sabe que há um filtro do MongoDB, nem que há duas consultas.

### Passo 4: o service

No `artigos.service.js`, a `pesquisarArtigos` de [O total diz quantas páginas há](#o-total-diz-quantas-páginas-há) substitui a `listarArtigos`, e o `import` do repository ganha a `procurarPagina` e a `contarArtigos`.

### Passo 5: o repository, as categorias e o modelo

No `artigos.repository.js`, entram as duas constantes, a `CAMPOS_DA_LISTA` e a `ORDEM_DA_LISTA`, e três funções. A `construirFiltro` está em [O servidor constrói o filtro](#o-servidor-constrói-o-filtro). A `procurarPagina` está em [Uma página salta e limita](#uma-página-salta-e-limita), e a `contarArtigos` em [O total diz quantas páginas há](#o-total-diz-quantas-páginas-há). A `procurarArtigos` passa a usar a `construirFiltro`. Cria-se o `src/categorias.js`, e o modelo passa a importar as categorias dele. Para o índice, cria-se o `src/medir-consulta.js` e corre-se antes de mexer no schema: deve dar 8 artigos lidos. Só depois o modelo ganha o `index: true` na categoria. Se a tua base já tiver o índice, de uma experiência anterior, o script dá logo 3.

### Passo 6: verificar

Com o seed corrido e a API ligada, faz no browser os pedidos que cobrem cada parâmetro e cada código. Antes de cada um, prevê a resposta com o contrato e com a tabela dos artigos por categoria:

| Pedido | Código | Resposta |
| --- | --- | --- |
| `/api/artigos` | 200 | página 1 de 2, `total` 8: a régua, o compasso, a esferográfica e o lápis |
| `/api/artigos?pagina=2` | 200 | o marcador, o caderno, o bloco e a resma |
| `/api/artigos?pagina=3` | 200 | `artigos` vazia, `total` 8 |
| `/api/artigos?limite=3&pagina=3` | 200 | o bloco e a resma; `totalPaginas` 3 |
| `/api/artigos?categoria=Escrita&limite=2&pagina=2` | 200 | só o marcador; `total` 3, `totalPaginas` 2 |
| `/api/artigos?esgotado=true` | 200 | só o bloco de notas, com stock 0 |
| `/api/artigos?esgotado=false&stockMaximo=4` | 200 | o compasso, a esferográfica e a resma |
| `/api/artigos?nome=Lápis` | 200 | a página 1, como sem o parâmetro: o `nome` é ignorado |
| `/api/artigos?categoria=papel` | 400 | `{"erro":"O parâmetro categoria tem de ser uma destas: Papel, Escrita, Desenho"}` |
| `/api/artigos?esgotado=sim` | 400 | `{"erro":"O parâmetro esgotado tem de ser true ou false"}` |
| `/api/artigos?pagina=0` | 400 | `{"erro":"O parâmetro pagina tem de ser um número inteiro, 1 ou maior"}` |
| `/api/artigos?limite=21` | 400 | `{"erro":"O parâmetro limite tem de ser um número inteiro de 1 a 20"}` |

Cada artigo das respostas tem só o `_id`, o nome, a categoria e o stock. A lista dos artigos a encomendar, `/api/artigos/abaixo-do-minimo`, continua a dar os quatro artigos, com todos os campos.

Por fim, com a API parada ou ligada, corre outra vez o `node --env-file=.env src/medir-consulta.js Papel`. Deve escrever a linha da base, `Artigos devolvidos: 3` e `Artigos lidos pela base: 3`, porque o índice da categoria já existe.

## Erros frequentes

### Todos os pedidos com esgotado dão 400

Mesmo `?esgotado=true` responde `O parâmetro esgotado tem de ser true ou false`. O controller compara com o booleano, `query.esgotado === true`, e não com o texto `"true"`. Do pedido só chegam textos, e o `===` nunca dá `true` entre um texto e um booleano. Os dois valores do `if` levam aspas.

### The comparison function must be either a function or undefined

A lista responde 500, e o terminal escreve esta mensagem a seguir a `Erro interno:`. O `sort` está depois do `await`, como em `const artigos = await Artigo.find(filtro);` seguido de `artigos.sort({ categoria: 1 })`. Depois do `await`, `artigos` já é um array, e o `sort` de um array espera uma função de comparação, e não um objeto. A ordem tem de ir na consulta, antes do `await`: `await Artigo.find(filtro).sort(ORDEM_DA_LISTA)`. Assim, quem ordena é a base, antes de saltar e de limitar.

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
