![Cabeçalho](../imagens/cabecalho.png)

# API Express e contratos

Neste guia, escreves o contrato da API do parque, que diz o que ela aceita e o que responde, e a API que o cumpre. São três pedidos: a lista das atrações, com filtros, uma atração de cada vez e as atrações com a fila longa. Os dados estão ainda num array, e a API faz-se primeiro num só ficheiro e depois em camadas, sem mudar nenhuma resposta.

Usa o HTTP de Sistemas de Informação, as camadas do tema anterior e os módulos do 11.º ano. Rever: [Os três códigos deste tema](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/03-http-rotas-e-middleware.md#os-três-códigos-deste-tema), [Uma fila, pela ordem do ficheiro](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/03-http-rotas-e-middleware.md#uma-fila-pela-ordem-do-ficheiro), [O servidor divide-se em quatro camadas](03-arquitetura-e-setup-node.md#o-servidor-divide-se-em-quatro-camadas) e [Exportar e importar](https://github.com/NunoMACastro/edu-docs-2ig-js-guias-2526/blob/8cf6ade3cf3d4508ea0fb4fbc5b2bedb29869a8f/JavaScript/13-Modulos-ES.md#2-exportar-e-importar). Para praticar: [laboratório](laboratorios/04-api-express-e-contratos-laboratorio.md) e [ficha de exercícios](exercicios/04-api-express-e-contratos-exercicios.md).

## Neste guia

1. [Parte 1: O contrato vem antes do código](#parte-1-o-contrato-vem-antes-do-código)
2. [Parte 2: A primeira versão, num só ficheiro](#parte-2-a-primeira-versão-num-só-ficheiro)
3. [Parte 3: As camadas em código](#parte-3-as-camadas-em-código)
4. [Parte 4: Um formato único para os erros](#parte-4-um-formato-único-para-os-erros)
5. [Exemplo guiado: do contrato às respostas verificadas](#exemplo-guiado-do-contrato-às-respostas-verificadas)

## Parte 1: O contrato vem antes do código

Uma API é usada por outros programas, como a interface em React. Antes de a escrever, escreve-se o que ela promete a esses programas.

### O contrato diz o que a API aceita e o que responde

Imagina que estás a escrever o componente React que mostra as atrações, e que um colega está a escrever a API. Para o teu `fetch`, precisas de saber que endereço pedes, com que parâmetros, e o que vem na resposta: uma lista ou um objeto, e com que campos. Precisas também de saber como é que o componente percebe que uma atração não existe. O teu colega precisa de saber o mesmo, do outro lado. Se cada um decidir por si, as duas partes não encaixam quando se juntarem.

O **contrato** de uma API é o documento que responde a estas perguntas, pedido a pedido. Para cada pedido, diz quatro coisas:

1. o método e o caminho;
2. os parâmetros: onde vêm (no caminho, na pesquisa ou no corpo), de que tipo são, se são obrigatórios e que valores servem;
3. a resposta quando corre bem: o código e a forma do JSON, com os nomes e os tipos dos campos;
4. todas as respostas de erro: o código e quando acontece.

Chama-se contrato porque obriga as duas partes. A API compromete-se a responder assim, e o cliente a pedir assim. Enquanto os dois o cumprirem, cada um pode mudar o seu código por dentro sem estragar o outro.

Na tua aplicação, o colega és tu, daqui a umas semanas, quando escreveres o React. O contrato que escreves agora diz-te como usar a tua própria API. E permite verificá-la antes de haver React: se a API responde ao que o contrato diz, cumpre-o.

Em Sistemas de Informação, a tabela de contratos HTTP do catálogo tem uma linha por pedido. O contrato de uma API leva a mesma ideia mais longe, em três pontos. Escreve-se antes do código, diz a forma exata do JSON de cada resposta e fica no Git, ao lado do código que o cumpre. Rever: [A tabela de contratos HTTP](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/03-http-rotas-e-middleware.md#a-tabela-de-contratos-http).

### No contrato, cada pedido tem os parâmetros e as respostas

A interface do parque vai precisar, por agora, de três pedidos. Arrancar uma volta, que o tema anterior também previa, muda a fila e fica para o tema seguinte. Cada pedido tem uma tabela com os parâmetros, quando os há, e outra com todas as respostas possíveis. O contrato está também no [exemplo publicado](../exemplos/acesso-a-dados/parque-api-com-camadas/contrato-da-api.md), com a rota de estado e os campos de uma atração explicados um a um.

`GET /api/atracoes` lista as atrações.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `categoria` | pesquisa | texto | não | qualquer; só aparecem as atrações dessa categoria |
| `filaMaxima` | pesquisa | inteiro | não | 0 ou mais; só aparecem as atrações com esse número de pessoas na fila, ou menos |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | os parâmetros são válidos | lista de atrações, possivelmente vazia |
| 400 | `filaMaxima` vem vazio (`?filaMaxima=`), não é um inteiro, ou é negativo | erro |

Cada atração da lista tem esta forma:

```json
{ "id": 1, "nome": "Montanha-russa Vertigem", "categoria": "Radical", "fila": 30, "lugares": 24, "precoCentimos": 450 }
```

O preço está em cêntimos, como no modelo do tema do Atlas. Há duas diferenças em relação ao Atlas. O `_id` dá lugar a um `id` inteiro, de 1 a 8, que se escreve num endereço como `/api/atracoes/2`. E a `localizacao` fica de fora, porque nenhum pedido a usa. No tema seguinte, com as atrações no MongoDB, o `id` passa a ser o `_id`, e o contrato muda nessa linha.

`GET /api/atracoes/:id` mostra uma atração.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `id` | caminho | inteiro | sim | 1 ou mais |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | a atração existe | a atração |
| 400 | o `id` não é um inteiro positivo | erro |
| 404 | não existe nenhuma atração com esse `id` | erro |

`GET /api/atracoes/filas-longas` lista as atrações com a fila longa, em que há mais gente à espera do que os lugares de uma volta. Não tem parâmetros. É a pergunta que, no tema do Atlas, ficou para o código. Rever: [A pergunta que a barra de consulta não faz](02-modelo-documental-e-consultas-no-atlas.md#a-pergunta-que-a-barra-de-consulta-não-faz).

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | lista de atrações, possivelmente vazia |

Qualquer outro pedido tem também a sua linha:

| Código | Quando | Corpo |
| --- | --- | --- |
| 404 | não há nenhuma rota com esse método e esse caminho | `{ "erro": "Rota não encontrada" }` |

E todas as respostas de erro têm a mesma forma, com a mensagem em `erro`:

```json
{ "erro": "Não existe a atração 99" }
```

O contrato não diz como a API está organizada por dentro, nem se as atrações estão num array ou numa base de dados. Isso decide-o quem escreve a API, e pode mudar sem o contrato mudar. Neste tema muda uma vez: a primeira versão cumpre o contrato num só ficheiro, e a segunda reparte o mesmo código por camadas, com as mesmas respostas.

### Cada linha do contrato verifica-se com um pedido

O contrato é também a lista do que se verifica. Cada linha de uma tabela de respostas diz o que a API responde a um pedido. Para a verificar, faz-se esse pedido no browser, com o separador Rede aberto, e compara-se o código e o corpo com o contrato.

Uma linha não fica verificada só com o pedido que corre bem. A linha do 400 do `filaMaxima` junta três casos, e cada um precisa do seu pedido. A eles juntam-se os do outro lado do limite, que dão 200: o pedido sem o parâmetro e o do menor valor aceite. São os **casos de fronteira**, os pedidos à volta do limite do que o contrato aceita:

| Pedido | O caso | O que o contrato diz |
| --- | --- | --- |
| `/api/atracoes` | sem o parâmetro | 200, as oito atrações |
| `/api/atracoes?filaMaxima=0` | o menor valor aceite | 200, só a Torre de queda, que não tem ninguém na fila |
| `/api/atracoes?filaMaxima=` | o parâmetro vazio | 400 |
| `/api/atracoes?filaMaxima=abc` | um valor que não é um número | 400 |
| `/api/atracoes?filaMaxima=-1` | um número abaixo do limite | 400 |

Os casos de fronteira apanham os erros que o pedido normal esconde. O do parâmetro vazio, por exemplo, está em [O `Number` transforma um texto vazio em 0](#o-number-transforma-um-texto-vazio-em-0).

Quando todas as linhas dão o que o contrato diz, sabes que a API o cumpre nos pedidos que fizeste, e não em todos os valores possíveis. Um pedido que ficou de fora, como `/api/atracoes?filaMaxima=2.5`, ainda pode esconder um erro. Por isso, cada linha do contrato leva pelo menos um pedido, e cada parâmetro os seus casos de fronteira. A verificação completa do parque está no [passo 7 do exemplo guiado](#passo-7-verificar-o-contrato).

## Parte 2: A primeira versão, num só ficheiro

Antes de dividir a API em camadas, escreve-se uma versão que cumpre o contrato com tudo no `src/server.js` do esqueleto, como os servidores de Sistemas de Informação. Quase tudo já conheces de lá, incluindo a verificação do `id` da rota de detalhe, com o 400 antes do 404. O que é novo é verificar assim cada parâmetro do contrato, e um caso que engana o `Number`: o parâmetro que vem vazio.

### O que chega no pedido verifica-se à entrada

Os parâmetros de um pedido chegam como texto, ou como uma lista de textos quando um nome se repete. E podem chegar errados: `?filaMaxima=abc`, `/api/atracoes/-3`, ou com um parâmetro que a API não conhece, como `?ordem=preco`. A rota não pode usar esses valores tal como vêm.

É a validação que fizeste em Sistemas de Informação com o `id`, agora para cada parâmetro do contrato: antes de usar um valor do pedido, confirma-se que serve. Chama-se verificar à entrada, e tem duas partes:

1. Só se leem os parâmetros que o contrato prevê, um a um. Um parâmetro que o contrato não prevê é ignorado: `?ordem=preco` dá as oito atrações, como um pedido sem parâmetros.
2. Os números convertem-se e comparam-se com os limites do contrato. O `filaMaxima` tem de ser um inteiro, 0 ou mais, e o `id`, um inteiro, 1 ou mais. Se o valor não servir, a resposta é 400, e o `return` acaba ali o pedido.

Depois da verificação, o resto da função trabalha com valores do tipo certo: o filtro compara a fila com o número 5, e não com o texto `"5"`.

Na primeira versão, a verificação está dentro de cada rota, antes de o valor ser usado. O ficheiro completo é este, e está pronto a correr em [parque-api-sem-camadas](../exemplos/acesso-a-dados/parque-api-sem-camadas/README.md):

```js check
// src/server.js: a API do parque, primeira versão, com tudo neste ficheiro.
// Os dados, a verificação dos pedidos, as regras do parque e as respostas
// estão juntos, como nos servidores de Sistemas de Informação. A versão
// seguinte separa-os em camadas, sem mudar nenhuma das respostas.
import express from "express";

// A porta vem do ambiente: em desenvolvimento, do ficheiro .env.
// Se não estiver definida, a API usa a 3000.
const PORTA = process.env.PORT || 3000;

const app = express();

// As atrações do parque, em memória. São dados temporários: no tema da
// ligação segura, passam a vir do MongoDB Atlas. São as mesmas que inseriste
// no Atlas, com um id numérico em vez do _id.
const atracoes = [
  { id: 1, nome: "Montanha-russa Vertigem", categoria: "Radical", fila: 30, lugares: 24, precoCentimos: 450 },
  { id: 2, nome: "Carrossel", categoria: "Calma", fila: 12, lugares: 40, precoCentimos: 150 },
  { id: 3, nome: "Torre de queda", categoria: "Radical", fila: 0, lugares: 12, precoCentimos: 380 },
  { id: 4, nome: "Roda gigante", categoria: "Calma", fila: 4, lugares: 48, precoCentimos: 250 },
  { id: 5, nome: "Barco pirata", categoria: "Radical", fila: 18, lugares: 36, precoCentimos: 300 },
  { id: 6, nome: "Comboio panorâmico", categoria: "Calma", fila: 22, lugares: 20, precoCentimos: 200 },
  { id: 7, nome: "Casa assombrada", categoria: "Terror", fila: 9, lugares: 6, precoCentimos: 320 },
  { id: 8, nome: "Mina abandonada", categoria: "Terror", fila: 2, lugares: 8, precoCentimos: 280 },
];

/**
 * Converte um texto num inteiro, ou devolve null se o texto não for um inteiro.
 * @param {string} texto o valor tal como chegou no pedido
 * @returns {number | null}
 */
function paraInteiro(texto) {
  // Number("") e Number("  ") dão 0, e não NaN. Sem esta verificação,
  // ?filaMaxima= (o parâmetro sem valor) seria tratado como ?filaMaxima=0.
  // Um parâmetro repetido, como ?filaMaxima=1&filaMaxima=2, chega como
  // um array, que não é texto: também não é um inteiro.
  if (typeof texto !== "string" || texto.trim() === "") {
    return null;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) ? numero : null;
}

// Rota de estado: serve para confirmar que a API está ligada e a responder.
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", aplicacao: "API do parque" });
});

// GET /api/atracoes, com os filtros opcionais ?categoria= e ?filaMaxima=.
// Só se leem os dois parâmetros que o contrato prevê; os outros são ignorados.
app.get("/api/atracoes", (req, res) => {
  let resultado = atracoes;

  if (req.query.categoria !== undefined) {
    resultado = resultado.filter((atracao) => atracao.categoria === req.query.categoria);
  }

  if (req.query.filaMaxima !== undefined) {
    const filaMaxima = paraInteiro(req.query.filaMaxima);
    if (filaMaxima === null || filaMaxima < 0) {
      res.status(400).json({ erro: "O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior" });
      return;
    }
    resultado = resultado.filter((atracao) => atracao.fila <= filaMaxima);
  }

  res.json(resultado);
});

// GET /api/atracoes/filas-longas. O caminho fixo vem antes do caminho com
// parâmetro. Ao contrário, /filas-longas seria tratado como um :id, e daria 400.
app.get("/api/atracoes/filas-longas", (req, res) => {
  // Regra do parque: uma atração tem a fila longa quando há mais gente à
  // espera do que os lugares de uma volta, e alguém fica para a seguinte.
  const comFilaLonga = atracoes.filter((atracao) => atracao.fila > atracao.lugares);
  res.json(comFilaLonga);
});

// GET /api/atracoes/:id
app.get("/api/atracoes/:id", (req, res) => {
  const id = paraInteiro(req.params.id);
  if (id === null || id < 1) {
    res.status(400).json({ erro: "O identificador da atração tem de ser um número inteiro positivo" });
    return;
  }
  const atracao = atracoes.find((atracao) => atracao.id === id);
  if (!atracao) {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  res.json(atracao);
});

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API a correr em http://localhost:${PORTA}`);
});
```

O ficheiro lê-se de cima para baixo, pela ordem em que o Node o executa ao arrancar. O `import`, a porta e a rota de estado são os do esqueleto. As atrações são as oito do Atlas, sem a localização. A `paraInteiro` é a conversão que as duas rotas com números usam, e a secção seguinte explica porque é que não é só um `Number`. Na rota de `/api/atracoes`, cada filtro que vier aplica-se ao resultado do anterior, e sem filtros vêm todos. Na rota de uma atração, primeiro verifica-se se o `id` faz sentido (400), e só depois se a atração existe (404), como na rota de detalhe de Sistemas de Informação. Todas as respostas que o ficheiro escreve, de sucesso e de erro, são JSON.

A rota `/api/atracoes/filas-longas` vem antes de `/api/atracoes/:id` pela regra das rotas de Sistemas de Informação: o `:id` aceita qualquer texto, e o Express fica com a primeira rota que encaixa. Ao contrário, o pedido das filas longas ia parar à rota de uma atração, que respondia 400 com a mensagem do identificador. O terminal não mostrava erro nenhum.

### O `Number` transforma um texto vazio em 0

A `paraInteiro` verifica o texto antes de chamar o `Number`, por causa de uma regra do JavaScript que engana muita gente. O `Number` tira os espaços das pontas do texto e converte o que sobra. Mas se não sobrar nada, o resultado não é `NaN`: é 0. A tabela compara as duas conversões:

| O que chega | `Number(texto)` | `paraInteiro(texto)` |
| --- | --- | --- |
| `"5"` | 5 | 5 |
| `" 5 "` | 5 | 5 |
| `"abc"` | `NaN` | `null` |
| `"1.5"` | 1.5 | `null` |
| `""` | 0 | `null` |
| `"   "` | 0 | `null` |

No pedido `/api/atracoes?filaMaxima=`, o parâmetro veio, mas sem valor. O `req.query.filaMaxima` não é `undefined`: é o texto vazio, `""`. Convertido só com o `Number`, como o `id` da rota de detalhe de Sistemas de Informação, passava a 0. O 0 é um inteiro e não é negativo, e a API respondia 200 com as atrações sem fila, que são só a Torre de queda. Quem fez o pedido esqueceu-se do número, e a API inventava-lhe um. O contrato diz que o parâmetro vazio dá 400.

Por isso, a `paraInteiro` devolve `null` para um texto vazio ou só com espaços, antes de chamar o `Number`. O `trim()` tira os espaços das pontas, e se fica `""`, não há número nenhum. A outra metade da condição, com o `typeof`, é para um parâmetro repetido, que não chega como texto. A última linha usa o operador `? :` do 11.º ano: devolve o número se for inteiro, e `null` se não for.

Para o `id`, a conversão de Sistemas de Informação chegava. Um `id` só com espaços dava 0, que fica abaixo do limite de 1 e dá 400 na mesma. Para o `filaMaxima`, o 0 é um valor válido, e não chega. A API usa a `paraInteiro` nos dois, para as duas rotas converterem da mesma maneira.

<details>
<summary>Para ires mais longe: o parâmetro repetido</summary>

A primeira metade da condição da `paraInteiro`, `typeof texto !== "string"`, trata de um caso mais raro. Em `?filaMaxima=1&filaMaxima=2`, o Express entrega um array, `["1", "2"]`, e não um texto. O `typeof` dá o tipo de um valor, em texto: `"string"` para um texto, e `"object"` para um array. Um array não tem o método `trim`, e chamá-lo fazia a rota falhar, com um erro 500 numa página HTML do Express. Como a condição usa `||`, quando o valor não é um texto, a segunda metade nem chega a correr, e a `paraInteiro` devolve `null`, como para `"abc"`.

</details>

### A primeira versão verificada fica de referência

Começar por um só ficheiro tem duas vantagens. A primeira é que há poucas novidades, a verificação de cada parâmetro e o texto vazio; o resto é Sistemas de Informação. A segunda é que, quando esta versão responde ao que o contrato diz, fica de referência. Depois, o código muda de ficheiro, camada a camada, e as respostas têm de continuar exatamente as mesmas. Se uma resposta mudar, foi a separação que a estragou.

A verificação desta versão é a tabela do [passo 2 do exemplo guiado](#passo-2-tudo-no-serverjs-e-verificar). Dá o que o contrato diz em todas as linhas menos numa. Um caminho que não existe, como `/api/atracao`, responde com o código certo, 404, mas numa página HTML do Express, e não em JSON. Essa linha fica para [Um formato único para os erros](#parte-4-um-formato-único-para-os-erros).

## Parte 3: As camadas em código

A primeira versão funciona, e para quatro rotas podia ficar assim. Mas a API vai crescer, e o ficheiro já mostra onde é que vai doer.

### O ficheiro único mistura HTTP, regras e dados

Lê o `server.js` da primeira versão com a pergunta do tema anterior, linha a linha: isto é HTTP, regra do parque ou dados? Cada tipo tem uma camada à espera:

| No `server.js` | O que é | Para onde vai |
| --- | --- | --- |
| o array `atracoes` | dados | um ficheiro de dados, `src/dados/atracoes.dados.js` |
| os `filter` e o `find`: a categoria, a fila até ao máximo, a fila maior do que os lugares, o `id` igual | regras do parque | o service |
| a `paraInteiro`, as leituras de `req.query` e `req.params`, os `res.status(...).json(...)` e os `res.json` | HTTP: ler o pedido, verificá-lo e responder | o controller |
| os `app.get`, com o método e o caminho | rotas: que pedido vai para que função | o ficheiro das rotas |
| a porta, a rota de estado e o `app.listen` | o arranque | fica no `server.js` |

Com tudo isto misturado, há problemas que já se veem neste ficheiro pequeno, e cada um tem a camada que o resolve:

| O problema no ficheiro único | Como fica com as camadas |
| --- | --- |
| A regra das filas longas está numa função que recebe o `req` e o `res`. Para a experimentar, é preciso ligar a API e fazer o pedido | A regra fica no service, que não recebe `req` nem `res` e se chama sem servidor |
| Na rota da lista, as linhas de HTTP e as de regra alternam. Para mudar um filtro, lês o HTTP à volta dele | O controller fica só com o HTTP, e o service só com as regras |
| Quando as atrações passarem para uma base de dados, cada rota ganha a sua consulta, e os pedidos de criar e apagar entram no mesmo ficheiro | As consultas ficam todas na camada dos dados, e cada pedido novo reparte-se pelos ficheiros das camadas |
| Para saber que pedidos a API aceita, tens de ler o ficheiro todo | As rotas ficam num ficheiro curto, que é a lista dos pedidos |

A separação começa por baixo, pelos dados: primeiro os dados e o service, depois o controller, depois as rotas e, por fim, o `server.js`. Como cada camada importa a de baixo, cada ficheiro novo já tem o que importa. O código quase não se reescreve: cada parte muda de ficheiro, ganha um `export` e passa a ser usada com um `import`. As funções das rotas ganham um nome, e onde uma rota usava o que passou para outra camada, passa a chamar uma função dela. As respostas não mudam, e é por isso que a tabela da primeira versão volta a servir no fim.

### As camadas ligam-se com `export` e `import`

Cada camada vive no seu ficheiro, numa pasta própria dentro de `src`. O nome do ficheiro diz o recurso e a camada, para se distinguirem nos separadores do editor:

```text
parque-api/
├── contrato-da-api.md
└── src/
    ├── server.js
    ├── dados/
    │   └── atracoes.dados.js           as atrações, por agora num array
    ├── services/
    │   └── atracoes.service.js         as regras sobre as atrações
    ├── controllers/
    │   └── atracoes.controller.js      o HTTP das atrações
    └── rotas/
        └── atracoes.rotas.js           que pedido vai para que função
```

No parque, as atrações ainda não vêm de uma base de dados. São **dados temporários**: um array num ficheiro, que ocupa por agora o lugar do repository. Quando os dados estão numa base, a camada de baixo é o repository, com as consultas do Mongoose, e liga-se às outras com os mesmos `import`. O que muda dentro das funções está em [Com uma base de dados, cada camada espera pela de baixo](#com-uma-base-de-dados-cada-camada-espera-pela-de-baixo). É o caso das cenas do jogo Fechado na escola, no [laboratório deste tema](laboratorios/04-api-express-e-contratos-laboratorio.md).

Num projeto com `"type": "module"`, cada ficheiro `.js` é um módulo. O que lá se declara fica fechado lá dentro, e outro ficheiro só o usa se ele tiver `export` e se o outro o pedir com `import`. Já o fizeste no 11.º ano. A novidade é que os ficheiros estão em pastas diferentes, e cada camada importa só a de baixo:

```mermaid
flowchart TD
    SV["server.js"] -->|importa| R["rotas/atracoes.rotas.js"]
    R -->|importa| C["controllers/atracoes.controller.js"]
    C -->|importa| S["services/atracoes.service.js"]
    S -->|importa| D["dados/atracoes.dados.js"]
```

Cada seta é um `import`. O `server.js` importa as rotas, as rotas importam o controller, o controller importa o service, e o service importa os dados. Nenhuma seta sobe: os dados não sabem que o service existe, e o service não sabe que o controller existe.

O primeiro `export` é o dos dados. O array é o mesmo da primeira versão, sem mudar uma atração, agora num ficheiro próprio e com `export` à frente do `const`:

```js check
// src/dados/atracoes.dados.js: as atrações do parque, em memória.
// São dados temporários: no tema da ligação segura, passam a vir do MongoDB Atlas.
// As atrações são as mesmas que inseriste no Atlas, com um id numérico em vez do _id.

export const atracoes = [
  { id: 1, nome: "Montanha-russa Vertigem", categoria: "Radical", fila: 30, lugares: 24, precoCentimos: 450 },
  { id: 2, nome: "Carrossel", categoria: "Calma", fila: 12, lugares: 40, precoCentimos: 150 },
  { id: 3, nome: "Torre de queda", categoria: "Radical", fila: 0, lugares: 12, precoCentimos: 380 },
  { id: 4, nome: "Roda gigante", categoria: "Calma", fila: 4, lugares: 48, precoCentimos: 250 },
  { id: 5, nome: "Barco pirata", categoria: "Radical", fila: 18, lugares: 36, precoCentimos: 300 },
  { id: 6, nome: "Comboio panorâmico", categoria: "Calma", fila: 22, lugares: 20, precoCentimos: 200 },
  { id: 7, nome: "Casa assombrada", categoria: "Terror", fila: 9, lugares: 6, precoCentimos: 320 },
  { id: 8, nome: "Mina abandonada", categoria: "Terror", fila: 2, lugares: 8, precoCentimos: 280 },
];
```

Do outro lado, o service pede-o com `import { atracoes } from "../dados/atracoes.dados.js"`. O nome entre chavetas é exatamente o do `export`. O caminho parte do ficheiro que faz o `import`: o service está em `src/services/`, os dois pontos (`..`) sobem uma pasta, para `src/`, e daí o caminho desce para `dados/atracoes.dados.js`. Um caminho que começa por `./`, com um ponto só, procura na mesma pasta.

Nos teus ficheiros, o caminho do `import` começa sempre por `./` ou `../` e acaba sempre na extensão `.js`. Num módulo do Node, a extensão não é opcional: sem ela, o ficheiro não é encontrado. O `import express from "express"` não tem nada disto, porque não é um ficheiro teu. É um pacote, que o Node vai buscar à pasta `node_modules`.

### O service fica com as regras, sem `req` nem `res`

As regras do parque passam para o service: os dois filtros da lista, a procura de uma atração e a regra das filas longas. Cada função recebe valores simples e devolve valores simples, e tem `export`, porque o controller vai precisar das três.

```js check
// src/services/atracoes.service.js: as regras do parque sobre as atrações.
// Recebe valores simples e devolve valores simples. Não sabe nada de HTTP:
// não usa req nem res, e por isso pode ser usado e testado sem servidor.
import { atracoes } from "../dados/atracoes.dados.js";

/**
 * Devolve as atrações que cumprem os filtros recebidos.
 * Os filtros já chegam verificados pelo controller; os que faltam não se aplicam.
 * @param {object} filtros com categoria (texto) e filaMaxima (número), os dois opcionais
 * @returns {object[]} as atrações, possivelmente nenhuma
 */
export function listarAtracoes(filtros) {
  let resultado = atracoes;
  if (filtros.categoria !== undefined) {
    resultado = resultado.filter((atracao) => atracao.categoria === filtros.categoria);
  }
  if (filtros.filaMaxima !== undefined) {
    resultado = resultado.filter((atracao) => atracao.fila <= filtros.filaMaxima);
  }
  return resultado;
}

/**
 * Procura uma atração pelo id.
 * @param {number} id um inteiro positivo, já verificado pelo controller
 * @returns {object | null} a atração, ou null se não existir
 */
export function obterAtracao(id) {
  const atracao = atracoes.find((atracao) => atracao.id === id);
  if (!atracao) {
    return null;
  }
  return atracao;
}

/**
 * Regra do parque: uma atração tem a fila longa quando há mais gente à
 * espera do que os lugares de uma volta, e alguém fica para a seguinte.
 * @returns {object[]} as atrações com a fila longa, possivelmente nenhuma
 */
export function atracoesComFilaLonga() {
  return atracoes.filter((atracao) => atracao.fila > atracao.lugares);
}
```

Cada função vem de uma rota da primeira versão, sem o HTTP à volta. A `listarAtracoes` são os dois `filter` da rota da lista, agora a ler os valores de um objeto `filtros`, e não do `req.query`. A `obterAtracao` é o `find` da rota de uma atração. Não decide que uma atração que falta é um 404, porque não sabe o que é um 404: diz só que não há, e o controller traduz. A `atracoesComFilaLonga` é a linha da regra, tal e qual.

Como nenhuma função usa `req` nem `res`, o service chama-se sem servidor. Na raiz do projeto, este comando corre um pequeno programa escrito ali mesmo, que importa duas funções do service e escreve o que elas devolvem:

```bash
node --input-type=module -e "import { listarAtracoes, atracoesComFilaLonga } from './src/services/atracoes.service.js'; console.log(listarAtracoes({}).length); console.log(listarAtracoes({ categoria: 'Radical' }).length); console.log(atracoesComFilaLonga().map((atracao) => atracao.nome));"
```

Antes de o correres, prevê as três linhas que ele escreve. Mostra `8`, `3` e os nomes das três atrações com a fila longa: a Montanha-russa Vertigem, o Comboio panorâmico e a Casa assombrada. Tudo sem browser, sem servidor e sem HTTP. Na primeira versão, para experimentar a mesma regra, tinhas de ligar a API e fazer o pedido.

### O controller verifica o pedido e escolhe a resposta

Sem as regras, o que fica nas rotas da primeira versão é HTTP: ler o pedido, verificá-lo, chamar o service e escolher a resposta. Passa para o controller, a camada que conhece o HTTP. A verificação à entrada fica aqui, antes de chamar o service, e tem duas consequências:

1. O controller constrói os filtros parâmetro a parâmetro, só com os que o contrato prevê, e nunca passa o `req.query` inteiro ao service. Com uma base de dados, um parâmetro que ninguém previu, como `?nome=Carrossel`, passava a ser um filtro que o contrato não tem.
2. O service recebe valores já verificados e do tipo certo, como o número 5, e não o texto `"5"`. Não tem de desconfiar do que recebe.

A divisão entre as duas camadas é esta. Saber se `"abc"` é um número é um problema do pedido, e é do controller. Saber se uma fila é longa é uma regra do parque, e é do service.

```js check
// src/controllers/atracoes.controller.js: a ponte entre o HTTP e o service.
// Lê e verifica o que vem no pedido, chama o service e escolhe o código
// e o corpo da resposta, sempre em JSON, como diz o contrato da API.
import { listarAtracoes, obterAtracao, atracoesComFilaLonga } from "../services/atracoes.service.js";

// Aqui fica a paraInteiro da primeira versão, sem mudar uma linha.

/** GET /api/atracoes, com os filtros opcionais ?categoria= e ?filaMaxima= */
export function listar(req, res) {
  const filtros = {};

  if (req.query.categoria !== undefined) {
    filtros.categoria = req.query.categoria;
  }

  if (req.query.filaMaxima !== undefined) {
    const filaMaxima = paraInteiro(req.query.filaMaxima);
    if (filaMaxima === null || filaMaxima < 0) {
      res.status(400).json({ erro: "O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior" });
      return;
    }
    filtros.filaMaxima = filaMaxima;
  }

  res.json(listarAtracoes(filtros));
}

/** GET /api/atracoes/filas-longas */
export function filasLongas(req, res) {
  res.json(atracoesComFilaLonga());
}

/** GET /api/atracoes/:id */
export function obter(req, res) {
  const id = paraInteiro(req.params.id);
  if (id === null || id < 1) {
    res.status(400).json({ erro: "O identificador da atração tem de ser um número inteiro positivo" });
    return;
  }
  const atracao = obterAtracao(id);
  if (atracao === null) {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  res.json(atracao);
}
```

As três funções exportadas são as três rotas da primeira versão, com duas diferenças. Têm nome, `listar`, `filasLongas` e `obter`, porque vão ser usadas noutro ficheiro, o das rotas. E, onde a primeira versão filtrava ou procurava no array, chamam o service. A `paraInteiro`, que o bloco não repete, veio do `server.js` tal como estava e fica sem `export`. Nenhum outro ficheiro precisa dela, e um nome que não se exporta não se usa por engano noutro sítio.

Segue um pedido com os dois filtros, `/api/atracoes?categoria=Radical&filaMaxima=18`, de camada em camada:

| Onde | O valor | O que mudou |
| --- | --- | --- |
| no `req.query` | `{ categoria: "Radical", filaMaxima: "18" }` | nada: os dois chegaram como texto |
| em `filtros`, no controller | `{ categoria: "Radical", filaMaxima: 18 }` | o 18 passou a número, depois de verificado |
| no service, depois do primeiro `filter` | a Montanha-russa Vertigem (30), a Torre de queda (0) e o Barco pirata (18) | ficaram as radicais |
| no service, depois do segundo | a Torre de queda (0) e o Barco pirata (18) | saiu a Montanha-russa, porque 30 é mais do que 18 |
| na resposta | 200, com as duas | o controller pôs a lista em JSON |

O pedido de uma atração que não existe mostra quem decide o quê:

```mermaid
sequenceDiagram
    participant B as Browser
    participant R as Rotas
    participant C as Controller
    participant S as Service
    B->>R: GET /api/atracoes/99
    R->>C: obter(req, res)
    C->>C: paraInteiro("99") dá 99, que é 1 ou mais
    C->>S: obterAtracao(99)
    S-->>C: null
    C-->>B: 404 com { "erro": "Não existe a atração 99" }
```

O controller verifica o `id`, o service procura e diz que não há, e é o controller que transforma esse `null` num 404. Com `/api/atracoes/abc`, o pedido nem chega ao service: o controller responde 400 logo na verificação.

### As rotas ficam num router, que o `server.js` monta

Falta dizer que pedido vai para que função. As três rotas das atrações começam todas por `/api/atracoes`, e ficam juntas num **router**. Um router é um conjunto de rotas, criado com `express.Router()`, que se monta todo de uma vez num caminho do servidor.

```js check
// src/rotas/atracoes.rotas.js: que pedido vai para que função do controller.
// Os caminhos são relativos ao sítio onde este router é montado, em server.js:
// "/" quer dizer /api/atracoes, e "/:id" quer dizer /api/atracoes/:id.
import express from "express";
import { listar, filasLongas, obter } from "../controllers/atracoes.controller.js";

const router = express.Router();

router.get("/", listar);
// O caminho fixo vem antes do caminho com parâmetro. Ao contrário,
// /filas-longas seria tratado como um :id, e daria 400.
router.get("/filas-longas", filasLongas);
router.get("/:id", obter);

export default router;
```

Cada rota recebe o nome de uma função do controller, sem a chamar: `listar`, e não `listar()`. É como o `onClick={somar}` do React, que recebe a função, e não o resultado de a chamar. É o Express que a chama, quando o pedido chega, com o `req` e o `res`. E o ficheiro acaba com `export default router`, que exporta uma só coisa, sem nome. Quem a importa escreve-a sem chavetas, e escolhe o nome. É a forma habitual quando um ficheiro existe para entregar uma só peça.

O `server.js` fica só com o arranque:

```js check
// src/server.js: o ponto de arranque da API do parque.
// Lê a configuração do ambiente, cria a aplicação Express, monta as rotas
// e liga-a à porta.
import express from "express";
import atracoesRotas from "./rotas/atracoes.rotas.js";

// A porta vem do ambiente: em desenvolvimento, do ficheiro .env.
// Se não estiver definida, a API usa a 3000.
const PORTA = process.env.PORT || 3000;

const app = express();

// Rota de estado: serve para confirmar que a API está ligada e a responder.
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", aplicacao: "API do parque" });
});

// Todos os pedidos começados por /api/atracoes seguem para o router das atrações.
app.use("/api/atracoes", atracoesRotas);

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API a correr em http://localhost:${PORTA}`);
});
```

Em relação à primeira versão, perdeu o array, a `paraInteiro` e as três rotas das atrações. Ganhou duas linhas: o `import atracoesRotas from "./rotas/atracoes.rotas.js"`, sem chavetas, porque o router é um `export default`, e o `app.use("/api/atracoes", atracoesRotas)`. É o `app.use` do middleware de Sistemas de Informação, agora com um caminho. O começo comum dos caminhos escreve-se uma só vez, aqui, e quem quiser saber que pedidos das atrações a API aceita lê as três linhas do router.

Com o router montado, um pedido começado por `/api/atracoes` procura-se no router pelo resto do caminho:

| Pedido | O resto do caminho | A rota do router | A função |
| --- | --- | --- | --- |
| `/api/atracoes` | `/` | `"/"` | `listar` |
| `/api/atracoes/filas-longas` | `/filas-longas` | `"/filas-longas"` | `filasLongas` |
| `/api/atracoes/2` | `/2` | `"/:id"`, com o `id` `"2"` | `obter` |
| `/api/atracoes/2/preco` | `/2/preco` | nenhuma | nenhuma: o router passa o pedido à frente |

### Com uma base de dados, cada camada espera pela de baixo

Um array em memória responde logo. Uma base de dados demora, e as funções do Mongoose devolvem uma promessa, como o `fetch`. Por isso, quando o repository ocupa o lugar dos dados temporários, as funções das três camadas passam a ser `async`, e cada chamada à camada de baixo leva um `await`. No jogo Fechado na escola, o pedido de uma cena fica assim, do repository ao controller:

```js
// Em src/repositories/cenas.repository.js: pergunta à base e espera pela resposta.
export async function procurarPorCodigo(codigo) {
  const encontradas = await Cena.find({ codigo: codigo });
  if (encontradas.length === 0) {
    return null;
  }
  return encontradas[0];
}

// Em src/services/cenas.service.js: espera pelo repository.
export async function obterCena(codigo) {
  const cena = await procurarPorCodigo(codigo);
  return cena;
}

// Em src/controllers/cenas.controller.js: espera pelo service e escolhe a resposta.
export async function obter(req, res) {
  const codigo = req.params.codigo;
  const cena = await obterCena(codigo);
  if (cena === null) {
    res.status(404).json({ erro: `Não existe a cena ${codigo}` });
    return;
  }
  res.json(cena);
}
```

O erro típico é esquecer um `await`. Se faltar no controller, a `cena` guarda a promessa, e não a cena. A promessa não é `null`, e o 404 nunca acontece: a API responde 200, com `{}`, até a uma cena que não existe. O terminal não mostra erro nenhum. Quando uma resposta 200 vier como `{}`, ou vazia, procura o `await` que falta.

### As camadas e o nome MVC

Em projetos de outras pessoas, vais encontrar a sigla **MVC**, de Model, View e Controller (modelo, vista e controlador). É uma forma de organizar uma aplicação em três papéis. O jogo Fechado na escola tem os três desde o passo 3, com as páginas feitas em Sistemas de Informação. Rever: [O Express procura os modelos na pasta views](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/04-ejs-e-reutilizacao-no-servidor.md#o-express-procura-os-modelos-na-pasta-views).

| Papel | O que faz | No jogo |
| --- | --- | --- |
| Model | Guarda os dados e as regras sobre eles | `src/models/`, `src/repositories/` e `src/services/` |
| View | Mostra os dados a quem usa a aplicação | os ficheiros EJS da pasta `views/` |
| Controller | Recebe o pedido, pede os dados ao Model e escolhe a resposta | `src/controllers/` |

```mermaid
flowchart LR
    P([pedido]) --> C[Controller]
    C -->|pede a cena| M[Model]
    M -->|devolve a cena| C
    C -->|entrega a cena| V[View]
    V --> H([página HTML])
```

Quando alguém abre a página de uma cena, o controller pede a cena ao Model e entrega-a à View, que faz a página HTML. A View não vai buscar os dados, e o Model não sabe quem os vai mostrar. As rotas não estão no nome, mas continuam lá: dizem que pedido vai para que função do controller.

Dois nomes podem enganar. Em Sistemas de Informação, chamas modelo ao ficheiro EJS, mas no MVC esse ficheiro é a View. E o Model é mais do que a pasta `models/`, que diz que campos tem uma cena e as regras de cada um. As regras do service e as consultas do repository também são dele.

A API do parque não tem View, tal como a API do jogo. O controller responde em JSON, e quem mostra os dados é outro programa, como a interface em React.

## Parte 4: Um formato único para os erros

As respostas de erro que a API escreve, os 400 e o 404 de uma atração, já têm a forma do contrato. Falta perceber porque é que isso importa, e cumprir a última linha do contrato, a de qualquer outro pedido.

### Todos os erros da API têm a mesma forma

Imagina uma API em que um erro vem como `{ "erro": "..." }`, outro como `{ "mensagem": "..." }` e um terceiro como texto simples. O cliente tinha de tratar cada pedido de maneira diferente. Com um **formato único** para os erros, trata-os todos da mesma forma. No React, para qualquer pedido à tua API, fica assim:

```js
const resposta = await fetch(`/api/atracoes/${id}`);
const dados = await resposta.json();
if (!resposta.ok) {
  // Qualquer erro da API traz a mensagem em dados.erro.
  setMensagemDeErro(dados.erro);
  return;
}
setAtracao(dados);
```

O `resposta.ok` é verdadeiro para os códigos 2xx e falso para os outros. O componente mostra a mensagem sem precisar de saber que erro foi.

As mensagens são para quem usa a aplicação, ou para quem programa o cliente. Dizem o que estava errado no pedido, de forma que se perceba o que corrigir. Por exemplo, "O identificador da atração tem de ser um número inteiro positivo", e não "Erro" nem "NaN". E nunca mostram o que está dentro do servidor: nem nomes de ficheiros, nem mensagens do Node, nem pormenores da base de dados.

### O middleware final fica depois de todas as rotas

Há uma resposta que a API ainda não escreve: a de um caminho que não existe, como `/api/atracao`, sem o `s`. Nenhuma rota lhe corresponde, e o Express responde sozinho, com o código 404 e uma página HTML com o texto `Cannot GET /api/atracao` (não é possível obter). O código está certo, mas o corpo não é JSON e não tem `erro`. No componente React acima, um endereço mal escrito fazia falhar o `await resposta.json()`. O corpo começa por `<!DOCTYPE html>`, que não é JSON, e o JavaScript dá um erro, `SyntaxError`, antes de chegar ao `if`.

A solução é o middleware final de Sistemas de Informação, agora a responder em JSON. É uma função registada com `app.use`, sem caminho, depois de todas as rotas, e por isso só lhe chegam os pedidos a que nenhuma respondeu. Rever: [O middleware final](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/03-http-rotas-e-middleware.md#o-middleware-final). Entra a seguir ao `app.use` das rotas, e com ele o `server.js` fica igual ao do [exemplo publicado](../exemplos/acesso-a-dados/parque-api-com-camadas/README.md):

```js
// Todos os pedidos começados por /api/atracoes seguem para o router das atrações.
app.use("/api/atracoes", atracoesRotas);

// Middleware final: nenhuma rota respondeu. Responde em JSON, como o resto
// da API, para quem a usa encontrar sempre o erro no mesmo sítio.
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});
```

A decisão é a ordem. O Express experimenta as rotas e os middlewares pela ordem em que foram registados, e o middleware final responde a tudo o que lhe chega. Por isso fica depois da rota de estado e do `app.use` das rotas, logo antes do `app.listen`:

```mermaid
flowchart TD
    P(["pedido"]) --> E{"é GET /api/estado?"}
    E -- sim --> RE["a rota de estado responde"]
    E -- não --> A{"começa por /api/atracoes?"}
    A -- sim --> RT{"o router tem uma rota com este método e o resto do caminho?"}
    RT -- sim --> C["o controller responde"]
    RT -- não --> F["o middleware final responde 404, Rota não encontrada"]
    A -- não --> F
```

Um pedido percorre o `server.js` de cima para baixo. Só chega ao middleware final se nem a rota de estado nem o router lhe responderem. É o caso de `/api/atracao`, que não começa por `/api/atracoes`, e de `/api/atracoes/2/preco`, que entra no router e não encontra lá nenhuma rota.

Se o middleware final estivesse antes do `app.use` das rotas, respondia `Rota não encontrada` a todos os pedidos das atrações, mesmo aos que existem. O `/api/estado` continuava a responder, porque está antes dele, e é essa a pista para o erro.

Fica por tratar um caso: um engano no próprio código, que dá 500. O Express ainda lhe responde com uma página HTML, e o tema seguinte passa-o também para JSON.

## Exemplo guiado: do contrato às respostas verificadas

O problema: a interface do parque vai precisar dos três pedidos do contrato. A API tem de os cumprir, primeiro num só ficheiro e depois em camadas, com as mesmas respostas. O exemplo parte do esqueleto do parque do tema anterior e segue a ordem em que se trabalha. A tabela mostra que ficheiros aparecem em cada passo e o que o `server.js` usa:

| Passo | Ficheiros novos | O que o `server.js` usa | Como se confirma |
| --- | --- | --- | --- |
| 1 | `contrato-da-api.md` | só a rota de estado, do esqueleto | pela leitura |
| 2 | nenhum: tudo no `server.js` | as suas rotas e o seu array | a tabela do passo 2 |
| 3 | os dados e o service | ainda as suas rotas e o seu array | o comando do service |
| 4 | o controller | ainda as suas rotas e o seu array | pela leitura |
| 5 | as rotas | o router, que usa o controller, o service e os dados | dois pedidos |
| 6 | nenhum: o middleware final, no `server.js` | o router e o middleware final | `/api/atracao` |
| 7 | nenhum | o mesmo | a tabela do passo 7 |
| 8 | nenhum | o mesmo | o commit |

No fim do passo 2, o `server.js` é o do [parque-api-sem-camadas](../exemplos/acesso-a-dados/parque-api-sem-camadas/README.md). No fim do passo 6, a pasta `src` é igual à do [parque-api-com-camadas](../exemplos/acesso-a-dados/parque-api-com-camadas/README.md).

### Passo 1: escrever o contrato

Antes de qualquer código, cria-se o `contrato-da-api.md`, na raiz do projeto. Leva os três pedidos, a resposta a qualquer outro pedido e o formato dos erros de [No contrato, cada pedido tem os parâmetros e as respostas](#no-contrato-cada-pedido-tem-os-parâmetros-e-as-respostas). Leva também a rota de estado, como o contrato do exemplo publicado. É a especificação do que vem a seguir, e a lista do que se verifica nos passos 2 e 7.

A decisão deste passo é que campos leva uma atração, e o critério é o que os pedidos usam ou devolvem. O `id` entra porque o pedido de uma atração o procura pelo caminho. O nome, a categoria, a fila e o preço entram porque a interface mostra cada atração com eles. E os lugares entram porque a regra das filas longas os usa, como os filtros usam a categoria e a fila.

### Passo 2: tudo no server.js, e verificar

O `src/server.js` do esqueleto ganha o que mostra [O que chega no pedido verifica-se à entrada](#o-que-chega-no-pedido-verifica-se-à-entrada). As atrações e a `paraInteiro` ficam a seguir a `const app = express();`, e as três rotas do contrato entre a rota de estado e o `app.listen`.

As atrações são as oito que inseriste no Atlas, com os mesmos nomes, categorias, filas, lugares e preços. O Tornado, que juntaste no fim do laboratório do tema 02, fica de fora. Depois, com a API ligada (`npm run dev`), faz no browser os pedidos que cobrem cada rota e cada código, com o separador Rede aberto. Antes de cada pedido, prevê o código e a resposta, com o contrato ao lado:

| Pedido | Código | Resposta |
| --- | --- | --- |
| `/api/estado` | 200 | `{"estado":"ok","aplicacao":"API do parque"}` |
| `/api/atracoes` | 200 | as oito atrações |
| `/api/atracoes?categoria=Radical&filaMaxima=18` | 200 | a Torre de queda (0) e o Barco pirata (18) |
| `/api/atracoes?filaMaxima=` | 400 | `{"erro":"O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior"}` |
| `/api/atracoes/2` | 200 | o Carrossel |
| `/api/atracoes/abc` | 400 | `{"erro":"O identificador da atração tem de ser um número inteiro positivo"}` |
| `/api/atracoes/99` | 404 | `{"erro":"Não existe a atração 99"}` |
| `/api/atracoes/filas-longas` | 200 | a Montanha-russa Vertigem, o Comboio panorâmico e a Casa assombrada |
| `/api/atracao` | 404 | a página de erro do Express, em HTML, com `Cannot GET /api/atracao` |

A última linha é a única que não cumpre o contrato: o código é o certo, mas o corpo é HTML. Com esta tabela verificada, a primeira versão fica de referência para os passos seguintes.

### Passo 3: os dados e o service, e um teste sem servidor

Escreve os ficheiros `src/dados/atracoes.dados.js` e `src/services/atracoes.service.js`, de [As camadas ligam-se com `export` e `import`](#as-camadas-ligam-se-com-export-e-import) e de [O service fica com as regras, sem `req` nem `res`](#o-service-fica-com-as-regras-sem-req-nem-res). A decisão é, linha a linha, o que é regra e vai para o service, e o que é HTTP e fica de fora. A tabela de [O ficheiro único mistura HTTP, regras e dados](#o-ficheiro-único-mistura-http-regras-e-dados) diz para onde vai cada parte.

O `server.js` ainda não usa estes ficheiros, e a API responde como no passo 2. Por isso, nesta altura, o array existe em dois sítios. É de propósito, e por pouco tempo. Se o tirasses já do `server.js`, as rotas dele deixavam de o encontrar, e quase todos os pedidos às atrações davam erro 500.

Confirma que o ficheiro dos dados exporta o array com o nome `atracoes`, o nome que o service importa. Depois experimenta o service sem servidor, com o comando de [O service fica com as regras, sem `req` nem `res`](#o-service-fica-com-as-regras-sem-req-nem-res). Tem de mostrar `8`, `3` e as três atrações com a fila longa.

### Passo 4: o controller

Escreve o ficheiro `src/controllers/atracoes.controller.js`, de [O controller verifica o pedido e escolhe a resposta](#o-controller-verifica-o-pedido-e-escolhe-a-resposta).

Nenhuma rota chama ainda o controller, porque o `server.js` continua com as rotas da primeira versão. Por isso, o controller não se experimenta no browser, e um erro de `import` deste ficheiro só aparece no passo 5. Confirma-o pela leitura:

- cada mensagem de erro é a que está na tabela do passo 2;
- cada `res.status(...).json(...)` de erro tem o `return` a seguir;
- nenhuma função passa o `req.query` inteiro ao service.

### Passo 5: as rotas e o router, e o server.js que os monta

Escreve primeiro o ficheiro `src/rotas/atracoes.rotas.js`, de [As rotas ficam num router, que o `server.js` monta](#as-rotas-ficam-num-router-que-o-serverjs-monta). Enquanto o `server.js` não o importar, este ficheiro não muda nada, e a API continua a responder pelas rotas da primeira versão.

Depois, muda o `src/server.js` para o dessa secção. Saem o array, a `paraInteiro` e as três rotas das atrações, que já estão nas camadas, e a rota de estado fica onde estava.

Ao guardar, o `--watch` reinicia a API, e o terminal volta a mostrar `API a correr em http://localhost:3000`. Se houver um erro de `import` num dos ficheiros novos, é agora que aparece. É a primeira vez que o `server.js` carrega as rotas, que carregam o controller, que carrega o service. A mensagem diz que ficheiro faltou e quem o pediu, como em [Erros frequentes](#erros-frequentes).

Dois pedidos confirmam a montagem, antes da verificação completa: `/api/estado` responde como no tema anterior, e `/api/atracoes` mostra as oito atrações.

### Passo 6: o formato único e o middleware final

Acrescenta o middleware final no fim do `src/server.js`, logo antes do `app.listen`, como em [O middleware final fica depois de todas as rotas](#o-middleware-final-fica-depois-de-todas-as-rotas).

Confirma que `/api/atracao` responde agora `{"erro":"Rota não encontrada"}`, com o código 404, no separador Rede. Confirma também, no contrato, que todas as respostas de erro têm a mesma forma, com a mensagem em `erro`. São os dois 400, o 404 de uma atração e este.

### Passo 7: verificar o contrato

Com a API ligada, faz cada pedido no browser, com o separador Rede aberto, e confere a resposta com o contrato:

| Pedido | Código | Resposta |
| --- | --- | --- |
| `/api/estado` | 200 | `{"estado":"ok","aplicacao":"API do parque"}` |
| `/api/atracoes` | 200 | as oito atrações |
| `/api/atracoes?categoria=Terror` | 200 | a Casa assombrada e a Mina abandonada |
| `/api/atracoes?filaMaxima=4` | 200 | a Torre de queda (0), a Roda gigante (4) e a Mina abandonada (2) |
| `/api/atracoes?categoria=Radical&filaMaxima=18` | 200 | a Torre de queda (0) e o Barco pirata (18) |
| `/api/atracoes?categoria=Molhada` | 200 | `[]` |
| `/api/atracoes?filaMaxima=abc` | 400 | `{"erro":"O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior"}` |
| `/api/atracoes?filaMaxima=` | 400 | o mesmo erro |
| `/api/atracoes?filaMaxima=-1` | 400 | o mesmo erro |
| `/api/atracoes?filaMaxima=0` | 200 | só a Torre de queda (0) |
| `/api/atracoes/1` | 200 | a Montanha-russa Vertigem |
| `/api/atracoes/2` | 200 | o Carrossel |
| `/api/atracoes/abc` | 400 | `{"erro":"O identificador da atração tem de ser um número inteiro positivo"}` |
| `/api/atracoes/0` | 400 | o mesmo erro |
| `/api/atracoes/99` | 404 | `{"erro":"Não existe a atração 99"}` |
| `/api/atracoes/filas-longas` | 200 | a Montanha-russa Vertigem, o Comboio panorâmico e a Casa assombrada |
| `/api/atracao` | 404 | `{"erro":"Rota não encontrada"}` |

Repara em duas linhas. A Roda gigante, com 4 pessoas na fila, aparece com `filaMaxima=4`, porque o contrato diz "esse número de pessoas na fila, ou menos". E a Casa assombrada, com 9 pessoas, está nas filas longas, e o Barco pirata, com 18, não: na Casa cabem 6 de cada vez, e no Barco cabem 36. Ter muita gente e ter a fila longa são coisas diferentes, e é o service que sabe a diferença.

Compara com a tabela do passo 2. Os pedidos que estão nas duas dão as mesmas respostas, com os mesmos códigos e as mesmas mensagens. A única diferença é o `/api/atracao`, que agora vem em JSON. A separação em camadas reorganizou o código sem tocar no que a API responde, como o contrato prometia.

### Passo 8: guardar no Git

No fim, o contrato e as camadas ficam guardados num commit:

```bash
git add .
git commit -m "API das atrações: contrato, rotas, controller e service com dados temporários"
```

## Erros frequentes

### Cannot set headers after they are sent to the client

O terminal mostra este erro depois de um pedido que devia dar 400. Falta o `return` a seguir ao `res.status(400).json(...)`: a função continua e tenta responder outra vez ao mesmo pedido. Rever: [Responder uma vez, e sair](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/03-http-rotas-e-middleware.md#responder-uma-vez-e-sair).

### A API não arranca: Cannot find module

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/controllers/atracoes.controller' imported from .../src/rotas/atracoes.rotas.js
```

Ou falta o `.js` no fim do caminho de um `import` de um ficheiro teu, ou o caminho parte da pasta errada. Dentro de `src/services/`, `./dados/atracoes.dados.js` procura uma pasta `dados` dentro de `services`, e o caminho certo é `../dados/atracoes.dados.js`. A mensagem diz que ficheiro não encontrou e quem o pediu.

### A API não arranca: does not provide an export named

```text
SyntaxError: The requested module '../controllers/atracoes.controller.js' does not provide an export named 'listarTodos'
```

O nome entre chavetas no `import` tem de ser exatamente o de um `export` do outro ficheiro. Aqui, o controller exporta `listar`, e pediu-se `listarTodos`. A mesma mensagem aparece quando a função não tem `export` à frente, e com chavetas num `export default`: `import { atracoesRotas } from "./rotas/atracoes.rotas.js"` falha, porque o router não foi exportado com esse nome. Um `export default` importa-se sem chavetas.

### Os pedidos às atrações não encontram a rota

Dentro do router, escreveste o caminho completo, `router.get("/api/atracoes", listar)`, e montaste o router em `/api/atracoes`. A rota ficou em `/api/atracoes/api/atracoes`, e é só aí que responde. Em `/api/atracoes`, aparece a página `Cannot GET /api/atracoes` do Express, antes do middleware final, ou `{"erro":"Rota não encontrada"}`, depois. O `/api/estado` continua a responder, porque não está no router. Dentro do router, os caminhos são relativos ao sítio onde ele é montado: `"/"`.

### A API não arranca: Cannot read properties of undefined

```text
TypeError: Cannot read properties of undefined (reading 'query')
```

Numa rota do router, a função do controller tem parênteses: `router.get("/", listar())`. Com eles, a função corre logo no arranque, sem pedido nenhum, e o `req` é `undefined`. Escreve só o nome, `listar`, para ser o Express a chamá-la quando chega um pedido.

## Palavras novas deste guia

- Contrato de uma API: o documento que diz, pedido a pedido, o que a API aceita e o que responde, também quando corre mal.
- Caso de fronteira: um pedido no limite do que o contrato aceita, como o parâmetro em falta, vazio, que não é um número ou fora dos limites.
- Dados temporários: as atrações num array, que ocupam o lugar do repository enquanto a API não usa uma base de dados.
- Router: um conjunto de rotas, criado com `express.Router()` e montado todo de uma vez num caminho do servidor.
- MVC: a organização de uma aplicação em Model (os dados e as regras), View (o que se mostra) e Controller (quem recebe os pedidos e liga os outros dois).
- Formato único dos erros: a mesma forma, `{ "erro": "..." }`, em todas as respostas de erro da API.

## O que vem a seguir

O tema seguinte é Ligação segura, CRUD e regras de domínio, em que as atrações passam para o MongoDB e a API passa a criá-las, alterá-las e apagá-las.

## Para saber mais

- [Encaminhamento no Express](https://expressjs.com/en/guide/routing/), em inglês: as rotas, os parâmetros de caminho e o `express.Router`, na secção sobre ele.
- [Códigos de estado HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status), na documentação da Mozilla, em inglês: a lista completa, com o significado de cada um.

![Rodapé](../imagens/rodape.png)
