![Cabeçalho](../imagens/cabecalho.png)

# Ligação segura, CRUD e regras de domínio

Neste guia, geres o parque de diversões de um jogo de construir parques. A API dele deixa de ler as atrações de um array e passa a criá-las, lê-las, alterá-las e apagá-las no MongoDB, com o Mongoose. Vês o que um pedido pode trazer, em que camada fica cada regra do parque e como a API recusa o que não as cumpre, sem estragar os dados.

Usa a API do parque com camadas, a ligação ao Atlas com o modelo, o seed e o `_id` dos documentos. Rever: [As camadas em código](04-api-express-e-contratos.md#parte-3-as-camadas-em-código), [a API ligada ao Atlas](../exemplos/acesso-a-dados/parque-api-com-atlas/README.md), [o seed da ficha do cinema](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/exercicios/04-ejs-e-reutilizacao-no-servidor-exercicios-cinema.md#exercício-2-a-ligação-o-modelo-e-o-seed) e [O campo _id e o ObjectId](02-modelo-documental-e-consultas-no-atlas.md#o-campo-_id-e-o-objectid). Para praticar: [laboratório](laboratorios/05-ligacao-segura-crud-e-regras-de-dominio-laboratorio.md) e [ficha de exercícios](exercicios/05-ligacao-segura-crud-e-regras-de-dominio-exercicios.md).

## Neste guia

1. [Parte 1: O contrato e a leitura na base de dados](#parte-1-o-contrato-e-a-leitura-na-base-de-dados)
2. [Parte 2: Criar e alterar só o que cumpre as regras](#parte-2-criar-e-alterar-só-o-que-cumpre-as-regras)
3. [Parte 3: Apagar com cuidado e guardar só o necessário](#parte-3-apagar-com-cuidado-e-guardar-só-o-necessário)
4. [Exemplo guiado: arrancar uma volta](#exemplo-guiado-arrancar-uma-volta)

## Parte 1: O contrato e a leitura na base de dados

Antes de escrever na base, a API precisa de um contrato novo e de uma base onde possa errar à vontade. Precisa também de um repository que vá buscar as atrações ao MongoDB.

### O contrato ganha criar, alterar e apagar

No tema anterior, o contrato do parque só tinha pedidos para ler. Mas quem constrói um parque também abre atrações novas, muda a fila quando chega gente e tira do mapa o que já não quer. Estas quatro operações têm um nome: **CRUD**, as iniciais, em inglês, de criar (create), ler (read), alterar (update) e apagar (delete). Quase todas as aplicações que guardam dados fazem estas quatro coisas.

Como no tema anterior, o contrato vem antes do código. Muda em três sítios: o identificador, os métodos e os códigos de estado.

O identificador deixa de ser o `id` de 1 a 8 que estava no array. Passa a ser o `_id` que o MongoDB deu a cada atração quando a inseriu, e é por ele que se pede uma atração:

```json
{ "_id": "6ae50cc456457b28519e9054", "nome": "Montanha-russa Vertigem", "categoria": "Radical", "fila": 30, "lugares": 24, "precoCentimos": 450, "__v": 0 }
```

O `__v` é o número de versão que o Mongoose acrescenta a cada documento que insere, como viste na ficha do cinema. Não o escreves nem o lês.

Os pedidos novos usam três métodos HTTP. O `POST` cria uma atração, o `PATCH` altera alguns campos de uma atração e o `DELETE` apaga uma atração. Existe também o `PUT`, que substitui o documento inteiro e obriga a enviar todos os campos. O parque usa o `PATCH`, porque o que mais muda é a fila, e o resto fica igual.

Os códigos de estado novos são três:

| Código | Nome | Quando |
| --- | --- | --- |
| 201 | Created (criado) | O pedido criou um recurso novo, e o corpo da resposta é esse recurso |
| 204 | No Content (sem conteúdo) | O pedido correu bem e não há nada a devolver, como depois de apagar |
| 409 | Conflict (conflito) | O pedido está bem escrito, mas choca com o estado dos dados, como apagar uma atração que ainda tem gente na fila |

O 409 não é um 400. Um 400 diz que o pedido está mal escrito, como uma fila em texto, e repetir o mesmo pedido dá sempre 400. Um 409 diz que o pedido está certo, mas que os dados, como estão agora, não o deixam passar. O mesmo `DELETE` passa mais tarde, quando a fila da atração chegar a 0.

O contrato fica assim, com os pedidos de leitura do tema anterior e o `_id` no lugar do `id`:

| Pedido | O que faz | Respostas |
| --- | --- | --- |
| `GET /api/atracoes` | Lista as atrações, com os filtros `?categoria=` e `?filaMaxima=` | 200; 400 se um filtro não for válido |
| `GET /api/atracoes/filas-longas` | Lista as atrações com mais gente na fila do que lugares numa volta | 200 |
| `GET /api/atracoes/:id` | Mostra uma atração | 200; 400 se o `id` não tiver a forma de um ObjectId; 404 se não existir |
| `POST /api/atracoes` | Cria uma atração, com os cinco campos no corpo | 201 com a atração criada; 400 se o corpo não cumprir as regras |
| `PATCH /api/atracoes/:id` | Altera os campos que vierem no corpo | 200 com a atração alterada; 400; 404 |
| `DELETE /api/atracoes/:id` | Apaga uma atração com a fila vazia | 204 sem corpo; 400; 404; 409 se ainda houver gente na fila |
| Qualquer outro | Nenhuma rota responde a esse método e a esse caminho | 404 com `{ "erro": "Rota não encontrada" }` |

Qualquer pedido pode ainda responder 500, com `{ "erro": "Erro interno do servidor" }`, se alguma coisa falhar dentro do servidor. Todas as respostas de erro continuam a ter a forma `{ "erro": "..." }`.

O corpo de um `POST` e de um `PATCH` leva os campos de uma atração, com estes tipos e estas regras:

| Campo | Tipo | Regras |
| --- | --- | --- |
| `nome` | texto | obrigatório; até 60 carateres, sem contar os espaços do início e do fim |
| `categoria` | texto | obrigatório; `Radical`, `Calma` ou `Terror` |
| `fila` | inteiro | as pessoas à espera; obrigatório; 0 ou mais |
| `lugares` | inteiro | os lugares de uma volta; obrigatório; 1 ou mais |
| `precoCentimos` | inteiro | o preço de uma volta, em cêntimos; obrigatório; 1 ou mais |

Num `POST`, os cinco são obrigatórios. Num `PATCH`, vem pelo menos um, e os que vierem cumprem as mesmas regras. Qualquer outro campo, como o `_id`, é recusado com 400. O contrato completo, pedido a pedido, está no exemplo [a API com o CRUD](../exemplos/acesso-a-dados/parque-api-com-crud/contrato-da-api.md).

### A ligação abre-se uma vez, no arranque

Já escreveste a `ligarBaseDeDados`, e o `server.js` chama-a antes do `app.listen`. Falta dizer porquê.

Ligar ao Atlas demora. O computador encontra o cluster na internet, os dois combinam como vão cifrar a conversa e o Atlas confirma o utilizador e a palavra-passe. Leva algumas centenas de milissegundos, mais do que a própria consulta. E o cluster gratuito aceita um número limitado de ligações ao mesmo tempo. Por isso, a API liga-se uma vez, no arranque, e o Mongoose usa essa ligação em todos os pedidos.

```mermaid
sequenceDiagram
    participant API as A API
    participant M as Mongoose
    participant A as Atlas
    participant B as Browser
    API->>M: ligarBaseDeDados()
    M->>A: liga-se, uma só vez
    A-->>M: ligação aberta
    API->>API: app.listen(PORTA)
    loop Cada pedido
        B->>API: GET /api/atracoes
        API->>M: Atracao.find(filtro), no repository
        M->>A: a consulta, pela mesma ligação
        A-->>M: as atrações
        M-->>API: as atrações
        API-->>B: 200 com as atrações
    end
```

O diagrama mostra a ordem do arranque: primeiro a ligação, depois o `app.listen`, e só então os pedidos, todos pela mesma ligação. A ligação vem antes do `app.listen` porque uma API que aceitasse pedidos antes de chegar aos dados deixava-os à espera. Se o Atlas não responder, é melhor a API não arrancar e dizer porquê no terminal.

### A cadeia de ligação fica só no servidor

A cadeia de ligação, a `MONGODB_URI`, leva o utilizador e a palavra-passe da base de dados, e quem a tiver lê, altera e apaga tudo. Por isso vive no `.env` do servidor, que o `.gitignore` deixa fora do Git. E nunca chega ao browser, porque tudo o que o browser recebe pode ser lido por quem o usa: o HTML, o JSON das respostas e o código da interface.

A interface feita com o React chega ao browser como um conjunto de ficheiros que ele descarrega, o **bundle**. Uma cadeia de ligação escrita num ficheiro do React, ou numa variável `VITE_` do `.env` do React, ia dentro do bundle, à vista de quem abrisse a aplicação. Rever: [O .env do React não guarda segredos](03-arquitetura-e-setup-node.md#o-env-do-react-não-guarda-segredos). É por isso que o React fala com a API, por HTTP, e só a API conhece a cadeia.

Pela mesma razão, o utilizador da base de dados que a API usa não deve poder mais do que ler e escrever dados. Não precisa de criar outros utilizadores nem de mudar o cluster, e se a cadeia escapar, faz menos estragos.

### A base de teste reconstrói-se com o seed

Neste tema vais criar, alterar e apagar atrações muitas vezes, e algumas experiências vão correr mal de propósito. Na base `parque`, a do laboratório do Atlas, perdias o que lá puseste à mão, como o Tornado e o mecânico dele.

Por isso, as experiências fazem-se numa **base de teste**: uma base de dados com dados conhecidos, que se pode estragar à vontade, porque um script a reconstrói. Fica no mesmo cluster, com o nome `parque-teste`, e a API passa a usá-la com esta linha do `.env`:

```text
DB_NAME=parque-teste
```

A API e o seed usam só a `parque-teste`, e a `parque` fica no cluster sem mudar. O MongoDB cria a base de teste sozinho, na primeira vez que alguém lá escreve. A `ligarBaseDeDados` também muda numa linha: sem o `DB_NAME`, usa a `parque-teste`, e nunca a `parque`.

```js
  await mongoose.connect(uri, { dbName: process.env.DB_NAME || "parque-teste" });
```

O script que reconstrói a base de teste é um seed, como o do cinema: apaga todas as atrações e insere as oito do início. Depois de qualquer experiência, corres o seed e a base volta ao princípio. Assim os resultados são previsíveis: quem correr o seed e fizer os mesmos pedidos obtém as mesmas respostas, menos nos `_id`, que o MongoDB dá de novo em cada seed.

O perigo está no `deleteMany({})`, que apaga todas as atrações da base onde o seed está ligado. No cinema não se notava, porque a base só tinha os filmes do próprio seed. No parque, bastava um `DB_NAME` errado para apagar a base do laboratório do Atlas. Por isso, o seed do parque tem uma verificação a mais: só continua se o nome da base acabar em `-teste`. Corre-se com `npm run seed`, como no cinema, pelo script `"seed": "node --env-file=.env src/seed.js"` do `package.json`:

```js check
// src/seed.js: reconstrói a base de teste do parque com as oito atrações.
// Corre-se à parte, com npm run seed. Apaga primeiro as atrações que lá
// estiverem, por isso pode correr-se as vezes que for preciso: depois de cada
// experiência, a base volta a ficar como estava no início.
import mongoose from "mongoose";
import { ligarBaseDeDados } from "./db/mongoose.js";
import { Atracao } from "./models/atracao.model.js";

// As atrações do parque, as mesmas do laboratório do Atlas, sem o _id:
// o MongoDB dá um a cada atração quando a insere.
const atracoes = [
  { nome: "Montanha-russa Vertigem", categoria: "Radical", fila: 30, lugares: 24, precoCentimos: 450 },
  { nome: "Carrossel", categoria: "Calma", fila: 12, lugares: 40, precoCentimos: 150 },
  { nome: "Torre de queda", categoria: "Radical", fila: 0, lugares: 12, precoCentimos: 380 },
  { nome: "Roda gigante", categoria: "Calma", fila: 4, lugares: 48, precoCentimos: 250 },
  { nome: "Barco pirata", categoria: "Radical", fila: 18, lugares: 36, precoCentimos: 300 },
  { nome: "Comboio panorâmico", categoria: "Calma", fila: 22, lugares: 20, precoCentimos: 200 },
  { nome: "Casa assombrada", categoria: "Terror", fila: 9, lugares: 6, precoCentimos: 320 },
  { nome: "Mina abandonada", categoria: "Terror", fila: 2, lugares: 8, precoCentimos: 280 },
];

try {
  await ligarBaseDeDados();
  // O seed apaga todas as atrações da base onde está ligado. Na base parque,
  // a do laboratório do Atlas, perdias o que lá inseriste à mão. Por isso,
  // só continua se o nome da base acabar em -teste.
  const nomeDaBase = mongoose.connection.name;
  if (!nomeDaBase.endsWith("-teste")) {
    console.error(`O seed só corre numa base de teste, e esta é a ${nomeDaBase}. Muda o DB_NAME no .env.`);
  } else {
    const apagadas = await Atracao.deleteMany({});
    console.log(`Apagadas ${apagadas.deletedCount} atrações`);
    // O insertMany verifica cada atração com as regras do schema antes de inserir.
    const inseridas = await Atracao.insertMany(atracoes);
    console.log(`Inseridas ${inseridas.length} atrações`);
  }
} catch (erro) {
  console.error(`O seed falhou: ${erro.message}`);
}

// A ligação fica aberta até alguém a fechar. Sem esta linha, o programa
// ficava à espera e não voltava ao terminal.
await mongoose.disconnect();
```

Com `DB_NAME=parque`, o terminal escreve isto, e as atrações da base `parque` ficam como estavam:

```text
Ligada à base de dados parque
O seed só corre numa base de teste, e esta é a parque. Muda o DB_NAME no .env.
```

O `mongoose.connection.name` é o nome da base a que a ligação chegou, o mesmo que a `ligarBaseDeDados` escreve na primeira linha. O `endsWith("-teste")` diz se esse nome acaba em `-teste`, e como não acaba, o seed não apaga nada. Com `DB_NAME=parque-teste`, escreve `Apagadas 0 atrações` e `Inseridas 8 atrações` da primeira vez, e `Apagadas 8 atrações` das seguintes.

### O repository troca o array pela base de dados

No tema anterior, a pasta `src/dados` ocupava o lugar do repository, com as oito atrações num array. Agora entra o repository, em `src/repositories/atracoes.repository.js`, a única camada que usa o modelo `Atracao` e escreve consultas do MongoDB. É o mesmo papel do repository das cenas, no passo 2 do jogo ([a fase 4, onde crias o repository das cenas](laboratorios/04-api-express-e-contratos-laboratorio.md#fase-4-as-camadas-ligam-se-com-export-e-import)).

O modelo `Atracao` é o da [API ligada ao Atlas](../exemplos/acesso-a-dados/parque-api-com-atlas/README.md), com duas diferenças. Perdeu a localização e o mecânico, que nenhum pedido do contrato usa. E ganhou as regras de cada campo, que estão em [As regras de cada campo ficam no schema](#as-regras-de-cada-campo-ficam-no-schema).

O repository começa pelo `import { Atracao } from "../models/atracao.model.js";`, e as primeiras funções são as dos pedidos de leitura:

```js
/**
 * Procura as atrações que cumprem as condições recebidas.
 * As condições que faltam não se aplicam; sem nenhuma, vêm todas as atrações.
 * @param {object} condicoes com categoria (texto) e filaAte (número), os dois opcionais
 * @returns {Promise<object[]>} as atrações encontradas, possivelmente nenhuma
 */
export async function procurarAtracoes(condicoes) {
  // O filtro é o mesmo que escreverias na barra do Atlas, construído aqui a
  // partir das condições. Nenhum valor do pedido entra nele sem ter sido verificado.
  const filtro = {};
  if (condicoes.categoria !== undefined) {
    filtro.categoria = condicoes.categoria;
  }
  if (condicoes.filaAte !== undefined) {
    filtro.fila = { $lte: condicoes.filaAte };
  }
  const atracoes = await Atracao.find(filtro);
  return atracoes;
}

/**
 * Procura uma atração pelo _id.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado pelo controller
 * @returns {Promise<object | null>} a atração, ou null se não existir
 */
export async function procurarPorId(id) {
  // O findById devolve o documento, ou null quando nenhum tem este _id.
  const atracao = await Atracao.findById(id);
  return atracao;
}
```

A `procurarAtracoes` recebe condições com nomes do parque, como `filaAte`, e transforma-as no filtro do MongoDB. É o único sítio da API onde aparece o `$lte`. A `procurarPorId` devolve `null` quando nenhuma atração tem aquele `_id`. Tal como a `obterAtracao` do tema anterior, não sabe o que é um 404: diz só que não há.

As funções do Mongoose devolvem uma promessa, porque perguntar à base demora. Por isso, o repository é `async`, e o service e o controller também passam a ser, com um `await` antes de cada chamada à camada de baixo. O service muda pouco. A `listarAtracoes` passa as condições ao repository, a `obterAtracao` pede-lhe a atração, e a `atracoesComFilaLonga` pede-lhe todas as atrações e aplica a regra do parque, como antes:

```js
/**
 * Devolve as atrações que cumprem os filtros recebidos.
 * Os filtros já chegam verificados pelo controller; os que faltam não se aplicam.
 * @param {object} filtros com categoria (texto) e filaMaxima (número), os dois opcionais
 * @returns {Promise<object[]>} as atrações, possivelmente nenhuma
 */
export async function listarAtracoes(filtros) {
  const condicoes = {};
  if (filtros.categoria !== undefined) {
    condicoes.categoria = filtros.categoria;
  }
  if (filtros.filaMaxima !== undefined) {
    // A fila máxima inclui o valor: com 4, entram as atrações com 4 pessoas na fila.
    condicoes.filaAte = filtros.filaMaxima;
  }
  const atracoes = await procurarAtracoes(condicoes);
  return atracoes;
}

/**
 * Procura uma atração pelo _id.
 * @param {string} id um identificador já verificado pelo controller
 * @returns {Promise<object | null>} a atração, ou null se não existir
 */
export async function obterAtracao(id) {
  const atracao = await procurarPorId(id);
  return atracao;
}

/**
 * Regra do parque: uma atração tem a fila longa quando há mais gente à
 * espera do que os lugares de uma volta, e alguém fica para a seguinte.
 * @returns {Promise<object[]>} as atrações com a fila longa, possivelmente nenhuma
 */
export async function atracoesComFilaLonga() {
  const atracoes = await procurarAtracoes({});
  return atracoes.filter((atracao) => atracao.fila > atracao.lugares);
}
```

O `filaMaxima`, que é o nome do contrato, passa a `filaAte`, o nome que o repository entende, para o repository não depender dos nomes do contrato. A regra das filas longas continua no service, porque é uma regra do parque, e não uma consulta. A base devolve as atrações, e quem decide que filas são longas é o service.

O `await` esquecido é o erro mais traiçoeiro desta mudança. Prevê: se a `listar` do controller ficasse sem o `await`, o que respondia `/api/atracoes`?

```js
/** GET /api/atracoes, com os filtros opcionais ?categoria= e ?filaMaxima= */
export async function listar(req, res) {
  // ... as verificações dos filtros, como no tema anterior ...
  const atracoes = listarAtracoes(filtros); // sem o await: um erro de propósito
  res.json(atracoes);
}
```

Responde 200 com `{}`, e o terminal não mostra erro nenhum. Sem o `await`, a variável `atracoes` guarda a promessa, e não a lista, e uma promessa escrita em JSON é um objeto vazio. O diagrama mostra o que acontece, pela ordem:

```mermaid
sequenceDiagram
    participant C as controller
    participant S as service e repository
    participant BD as MongoDB
    C->>S: listarAtracoes(filtros), sem await
    S->>BD: Atracao.find(filtro)
    S-->>C: uma promessa, ainda sem a lista
    C->>C: res.json(promessa) responde {}
    BD-->>S: as atrações, quando já ninguém espera
```

A pista é a forma da resposta: um objeto vazio onde se esperava uma lista. No service, o mesmo esquecimento dá outro sintoma quando a função usa o resultado. Na `atracoesComFilaLonga`, a API responde 500, e o terminal diz `atracoes.filter is not a function`, porque uma promessa não tem `filter`.

### A forma do `_id` verifica-se antes de ir à base

O contrato diz que `GET /api/atracoes/:id` responde 400 quando o `id` não tem a forma de um ObjectId, e 404 quando tem a forma certa mas nenhuma atração o tem.

Sem verificação, o `findById("abc")` não devolve `null`. O Mongoose tenta converter `"abc"` num ObjectId, não consegue e lança um erro de conversão, o `CastError`. A API responde 500, como se a culpa fosse do servidor, numa página HTML do Express, como no tema anterior. O terminal mostra o erro, que começa por esta linha:

```text
CastError: Cast to ObjectId failed for value "abc" (type string) at path "_id" for model "Atracao"
```

Um ObjectId escrito em texto tem 24 carateres, cada um de 0 a 9 ou de `a` a `f`. O controller verifica essa forma antes de chamar o service, com uma função pequena:

```js check
/**
 * Diz se um texto tem a forma de um identificador do MongoDB, um ObjectId
 * escrito em texto: 24 carateres, cada um de 0 a 9 ou de a a f.
 * Não diz se a atração existe; isso só a base de dados sabe.
 * @param {string} texto o valor tal como chegou no caminho do pedido
 * @returns {boolean}
 */
function eIdentificador(texto) {
  if (typeof texto !== "string" || texto.length !== 24) {
    return false;
  }
  for (const carater of texto.toLowerCase()) {
    if (!"0123456789abcdef".includes(carater)) {
      return false;
    }
  }
  return true;
}
```

Prevê o que a `eIdentificador` devolve para `"abc"`, para `"6AE50CC456457B28519E9054"`, com letras maiúsculas, e para `"zzzzzzzzzzzzzzzzzzzzzzzz"`.

Devolve `false`, `true` e `false`. O `"abc"` não tem 24 carateres, e a função para logo na primeira verificação. O texto em maiúsculas passa, porque o `toLowerCase()` o põe em minúsculas antes de comparar, e o MongoDB aceita as duas formas. Os 24 `z` têm o comprimento certo. O `for...of` percorre o texto um carater de cada vez, e o `includes`, que também existe nos textos, diz que o primeiro `z` não está em `"0123456789abcdef"`.

Com esta função, a `obter` faz as duas verificações pela ordem do contrato. Primeiro a forma, que o controller vê sem ir à base, com 400. Depois a existência, que só a base sabe, com 404 quando o service devolve `null`:

```js
/** GET /api/atracoes/:id */
export async function obter(req, res) {
  const id = req.params.id;
  if (!eIdentificador(id)) {
    res.status(400).json({ erro: "O identificador da atração tem de ter 24 carateres, de 0 a 9 e de a a f" });
    return;
  }
  const atracao = await obterAtracao(id);
  if (atracao === null) {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  res.json(atracao);
}
```

<details>
<summary>Para ires mais longe: a função do Mongoose</summary>

O Mongoose tem uma função parecida, a `mongoose.isValidObjectId`. O controller não a usa, porque assim não precisa de importar o Mongoose: só o repository conhece a base de dados.

</details>

## Parte 2: Criar e alterar só o que cumpre as regras

Escrever na base é mais delicado do que ler. Uma leitura mal feita mostra uma lista errada, e corrige-se no código; uma escrita mal feita fica guardada, como um preço negativo ou uma atração sem nome. Esta parte mostra como os dados chegam no pedido e quem recusa os que não servem.

### O corpo do pedido chega em `req.body`

Para criar uma atração são precisos cinco campos, alguns com espaços e acentos. No endereço ficavam desajeitados, e os endereços ficam guardados no histórico do browser e nos registos dos servidores. Por isso, os pedidos `POST` e `PATCH` levam os dados no **corpo do pedido**, uma parte do pedido que vem depois do endereço e dos **cabeçalhos**. Os cabeçalhos são as linhas de informação que acompanham o pedido. Um `POST` que cria uma atração viaja assim:

```text
POST /api/atracoes HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{ "nome": "Tornado", "categoria": "Radical", "fila": 0, "lugares": 16, "precoCentimos": 350 }
```

A primeira linha é o método e o caminho, as duas seguintes são cabeçalhos, e o corpo vem depois da linha em branco. O cabeçalho `Content-Type` diz em que formato vem o corpo, e no parque o corpo vem em JSON, como as respostas.

O Express não lê o corpo sozinho. Quem o lê é um middleware, o `express.json()`, registado no `server.js` antes das rotas:

```js
// Lê o corpo dos pedidos que chegam em JSON e põe-no em req.body, já como
// objeto. Sem esta linha, o req.body ficava undefined em todos os pedidos.
app.use(express.json());
```

Quando o `Content-Type` diz `application/json`, o `express.json()` lê o texto do corpo, converte-o num objeto e guarda-o em `req.body`.

A barra de endereço do browser só faz pedidos `GET`. Os outros fazem-se na consola das ferramentas de programador, com o `fetch` que conheces do 11.º ano. O `fetch` aceita um segundo argumento, com o método, os cabeçalhos e o corpo. A função `pedir` junta isso e escreve na consola o código e o corpo da resposta:

```js check
// Faz um pedido à API e escreve na consola o código e o corpo da resposta.
async function pedir(metodo, caminho, corpo) {
  const opcoes = { method: metodo };
  if (corpo !== undefined) {
    // O cabeçalho diz à API que o corpo vem em JSON. O JSON.stringify
    // escreve o objeto como texto JSON, que é o que viaja no pedido.
    opcoes.headers = { "Content-Type": "application/json" };
    opcoes.body = JSON.stringify(corpo);
  }
  const resposta = await fetch(caminho, opcoes);
  const texto = await resposta.text();
  console.log(resposta.status, texto);
}
```

Sem corpo, como num `DELETE`, a função só envia o método. A resposta lê-se como texto, e não com o `.json()`, porque uma resposta 204 não tem corpo, e o `.json()` falhava com ela.

O caminho começa em `/api`, sem `http://localhost:3000`, porque o `fetch` o completa com o endereço da página aberta. Por isso, a consola tem de estar numa página da tua API, como `/api/estado`. Cola-se lá a função, e depois `await pedir("GET", "/api/estado")` escreve `200 {"estado":"ok","aplicacao":"API do parque"}`.

### Só passam os campos de uma lista fechada

O controller recebe o corpo em `req.body`, já como objeto. Passá-lo tal e qual ao service, e daí ao `Atracao.create`, escreve-se numa linha e funciona com os pedidos bem feitos. O problema são os outros, porque o `req.body` traz o que quem pediu quiser:

| O corpo traz | O que acontecia se seguisse inteiro |
| --- | --- |
| `"_id": "000000000000000000000001"` | Quem pediu escolhia o identificador da atração |
| `"precoCentimo": 500`, sem o `s`, num `PATCH` | Nada dava erro: o preço ficava como estava, e quem pediu achava que o tinha mudado |
| `"nome": { "$ne": null }` | Numa rota que procurasse pelo nome, como `Atracao.find({ nome: req.body.nome })`, o objeto era lido como o operador `$ne`, "diferente de", e escolhia todas as atrações com nome |

A solução para os três é a mesma. O controller tem uma **lista fechada** dos campos aceites, e cada um tem de vir com o tipo do contrato. Um campo que não está na lista é recusado com 400, com uma mensagem que diz qual é. Recusar, em vez de ignorar, é o que apanha o `precoCentimo`. Os campos copiam-se um a um para um objeto novo, e o `req.body` nunca segue inteiro:

```js
// Os campos que o corpo de um pedido pode trazer, para criar ou alterar uma
// atração. É uma lista fechada: um campo que não esteja aqui é recusado.
const CAMPOS_DE_TEXTO = ["nome", "categoria"];
const CAMPOS_INTEIROS = ["fila", "lugares", "precoCentimos"];

/**
 * Lê do corpo do pedido os campos de uma atração: só os da lista, cada um com o tipo certo.
 * Não verifica os valores, como o mínimo ou as categorias: essas são regras do
 * parque, e quem as verifica é o schema do modelo.
 * @param {unknown} corpo o req.body, tal como o express.json() o deixou
 * @returns {object} { erro } com a mensagem do primeiro problema, ou { dados } com os campos lidos
 */
function lerCamposDaAtracao(corpo) {
  // Sem corpo em JSON, o req.body fica undefined.
  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    return { erro: "O corpo do pedido tem de ser um objeto JSON" };
  }
  // O objeto dados recebe só os campos da lista, copiados um a um.
  // O req.body nunca segue inteiro para o service.
  const dados = {};
  for (const campo of Object.keys(corpo)) {
    const valor = corpo[campo];
    if (CAMPOS_DE_TEXTO.includes(campo)) {
      // Um objeto no lugar de um texto, como { "$ne": null }, é recusado aqui.
      // Se chegasse a um filtro, seria lido como um operador do MongoDB.
      if (typeof valor !== "string") {
        return { erro: `O campo ${campo} tem de ser um texto` };
      }
    } else if (CAMPOS_INTEIROS.includes(campo)) {
      if (!Number.isInteger(valor)) {
        return { erro: `O campo ${campo} tem de ser um número inteiro` };
      }
    } else {
      return { erro: `O campo ${campo} não é aceite` };
    }
    dados[campo] = valor;
  }
  return { dados: dados };
}
```

Prevê o que a `lerCamposDaAtracao` devolve para estes três corpos: `{ "nome": "Tornado", "fila": "10" }`, `{ "nome": "Tornado", "_id": "x" }` e `{ "nome": { "$ne": null } }`.

A função começa por confirmar que o corpo é um objeto. O `typeof` de `null` e o de um array também dão `"object"`, e por isso há mais duas condições: o `Array.isArray` diz se um valor é um array. Depois percorre os nomes dos campos que vieram, que o `Object.keys(corpo)` dá numa lista, e devolve `{ erro }` ao primeiro problema:

| Corpo | Campo | O que a função vê | O que devolve |
| --- | --- | --- | --- |
| 1 | `nome` | está nos textos, e `"Tornado"` é um texto | nada ainda: copia-o para `dados` |
| 1 | `fila` | está nos inteiros, mas o `"10"` entre aspas é um texto, e o `Number.isInteger` de um texto é `false` | `{ erro: "O campo fila tem de ser um número inteiro" }` |
| 2 | `nome` | está certo | nada ainda: copia-o para `dados` |
| 2 | `_id` | não está em nenhuma das duas listas | `{ erro: "O campo _id não é aceite" }` |
| 3 | `nome` | está nos textos, mas o valor é um objeto, e o `typeof` dele é `"object"` | `{ erro: "O campo nome tem de ser um texto" }` |

Se todos os campos passarem, devolve `{ dados }`, com a cópia, e o controller só tem de ver qual das duas propriedades veio.

A mesma ideia vale para a pesquisa. Repetido, como em `?categoria=Radical&categoria=Calma`, o parâmetro chega como um array. Com as atrações no array do tema anterior, a comparação com o texto da categoria falhava sempre. Com a base, o Mongoose devolve as atrações das duas categorias, uma pesquisa que o contrato não prevê e que quem fez o pedido escolheu. Por isso, a `listar` confirma que a categoria é um texto:

```js
  if (req.query.categoria !== undefined) {
    // Repetido, como ?categoria=Radical&categoria=Calma, o parâmetro chega
    // como um array, e não como um texto.
    if (typeof req.query.categoria !== "string") {
      res.status(400).json({ erro: "O parâmetro categoria tem de ser um texto, e só pode vir uma vez" });
      return;
    }
    filtros.categoria = req.query.categoria;
  }
```

<details>
<summary>Para ires mais longe: os nomes destes ataques</summary>

Guardar tudo o que vem num pedido é um erro tão conhecido que tem nome em inglês: mass assignment, atribuição em massa. Noutra aplicação, um campo `"administrador": true` no registo de um utilizador dava-lhe poderes que ninguém lhe quis dar. Pôr um operador como o `$ne` no lugar de um valor chama-se injeção de operadores, uma forma de NoSQL injection. Com estes nomes, encontras muita informação sobre os dois.

</details>

### As regras de cada campo ficam no schema

Uma fila de -3 é um inteiro, e passa a lista fechada. Uma categoria `Molhada` é um texto, e também passa. Mas numa fila não há -3 pessoas, e a categoria não é nenhuma das três do parque. Estas regras são do **domínio**, o assunto de que a aplicação trata: dizem o que faz sentido para o parque, e não como se escreve um pedido.

As regras ficam onde podem ser garantidas. Escritas no controller, só protegiam os pedidos que passam por ele, e o seed ou um script de experiências escreviam atrações sem elas. Escritas no schema do modelo, protegem tudo o que cria atrações, porque tudo passa pelo modelo. O schema do parque passa a dizer, campo a campo, o tipo e as regras:

```js check
// src/models/atracao.model.js: o modelo das atrações do parque, no Mongoose.
// O schema descreve a forma dos documentos da coleção atracoes e guarda as
// regras de cada campo: o que é obrigatório, os mínimos e as categorias.
// Tudo o que cria atrações passa por estas regras: a API, o seed e os scripts.
// As alterações só passam quando o pedido leva o runValidators.
import mongoose from "mongoose";

// As categorias das atrações do parque. Uma atração de outra categoria é recusada.
const CATEGORIAS = ["Radical", "Calma", "Terror"];

const atracaoSchema = new mongoose.Schema({
  nome: {
    type: String,
    // O segundo valor de cada regra é a mensagem que a API devolve quando
    // a regra falha. Sem ele, o Mongoose escrevia uma mensagem em inglês.
    required: [true, "O nome é obrigatório"],
    // O trim tira os espaços do início e do fim antes de verificar e guardar.
    // Um nome só com espaços fica vazio, e o required recusa-o.
    trim: true,
    maxlength: [60, "O nome tem no máximo 60 carateres"],
  },
  categoria: {
    type: String,
    required: [true, "A categoria é obrigatória"],
    enum: { values: CATEGORIAS, message: "A categoria tem de ser Radical, Calma ou Terror" },
  },
  fila: {
    type: Number,
    required: [true, "A fila é obrigatória"],
    min: [0, "A fila não pode ser negativa"],
  },
  lugares: {
    type: Number,
    required: [true, "Os lugares são obrigatórios"],
    min: [1, "Uma volta tem de ter pelo menos 1 lugar"],
  },
  precoCentimos: {
    type: Number,
    required: [true, "O preço é obrigatório"],
    min: [1, "O preço tem de ser de pelo menos 1 cêntimo"],
  },
});

// O terceiro argumento é o nome da coleção, escrito à mão, para o Mongoose
// não o inventar com as regras do plural em inglês.
export const Atracao = mongoose.model("Atracao", atracaoSchema, "atracoes");
```

Cada campo deixou de ter só o tipo, como `nome: String`, e passou a ser um objeto com o tipo e as regras. São cinco opções:

| Opção | O que faz | No parque |
| --- | --- | --- |
| `required` | O campo é obrigatório; num texto, um texto vazio também conta como em falta | Os cinco campos |
| `trim` | Não é uma regra, é uma limpeza: tira os espaços do início e do fim antes de verificar e de guardar | O `nome`: `"  Tornado  "` fica `"Tornado"`, e `"   "` fica vazio, e o `required` recusa-o |
| `maxlength` | O comprimento máximo de um texto | O `nome`, até 60 |
| `min` | O valor mínimo de um número | A `fila`, 0; os `lugares` e o `precoCentimos`, 1 |
| `enum` | A lista dos valores possíveis | A `categoria` |

Cada regra leva uma mensagem em português, que é a que a API vai devolver, e por isso escreve-se para quem usa a aplicação. Antes de criar um documento, o Mongoose verifica as regras. Se alguma falhar, não escreve nada e lança um erro de validação, o `ValidationError`, com as mensagens das regras que falharam.

A divisão fica assim: o controller vê a forma do pedido, os campos da lista e o tipo de cada um, e o schema vê os valores. Um corpo `{ "fila": "dez" }` é recusado pelo controller, porque não é um inteiro. Um corpo `{ "fila": -3 }` passa o controller e é recusado pelo schema.

O tipo fica no controller porque o schema converte antes de verificar. O `type: Number` transforma o texto `"10"` no número 10, sem dizer nada, e aceita 2.5, embora não haja meias pessoas numa fila. Um texto que não consegue converter, como `"dez"`, dá um erro com uma mensagem em inglês. Quando se cria, é um `ValidationError`. Quando se altera, é um `CastError`, que acaba num 500. Só o controller vê o valor como veio no pedido, e por isso é ele que sabe se veio um inteiro.

### O POST cria o documento e responde 201

Com a lista fechada e o schema, criar uma atração é curto. No repository, o `create` verifica as regras do schema e insere:

```js
/**
 * Insere uma atração nova. O schema verifica as regras de cada campo antes de
 * inserir; se alguma falhar, a promessa é rejeitada com um ValidationError.
 * @param {object} dados os campos da atração, só os da lista do controller
 * @returns {Promise<object>} a atração inserida, já com o _id que o MongoDB lhe deu
 */
export async function inserirAtracao(dados) {
  const atracao = await Atracao.create(dados);
  return atracao;
}
```

O service passa os dados ao repository. É uma função curta, que existe para o controller só conhecer o service:

```js
/**
 * Cria uma atração nova. As regras de cada campo estão no schema do modelo.
 * @param {object} dados os campos da atração, já com o tipo verificado pelo controller
 * @returns {Promise<object>} a atração criada
 */
export async function criarAtracao(dados) {
  const atracao = await inserirAtracao(dados);
  return atracao;
}
```

O controller lê o corpo com a lista fechada, chama o service e responde 201, com a atração criada. A rota junta-se ao router com `router.post("/", criar);`.

```js
/** POST /api/atracoes, com a atração nova no corpo, em JSON */
export async function criar(req, res) {
  const leitura = lerCamposDaAtracao(req.body);
  if (leitura.erro) {
    res.status(400).json({ erro: leitura.erro });
    return;
  }
  // Se uma regra do schema falhar, o criarAtracao rejeita a promessa, e o
  // Express passa o erro ao middleware de erros, no server.js, que responde 400.
  const atracao = await criarAtracao(leitura.dados);
  res.status(201).json(atracao);
}
```

### O middleware de erros responde em JSON

O comentário do `criar` fala de uma peça que o `server.js` ainda não tem. Sem ela, uma atração com fila -1 fica sem a resposta do contrato. O `create` rejeita a promessa, o `await` do controller lança o `ValidationError`, e nenhuma linha do controller o apanha. Com o `server.js` do tema anterior, o Express responde 500, numa página HTML com as linhas do erro e os caminhos dos teus ficheiros.

No Express 5, um erro lançado dentro de uma função `async` de uma rota não se perde: o Express apanha-o e passa-o ao **middleware de erros**. É um middleware com quatro parâmetros, `(erro, req, res, next)`, em vez de três, e é pelos quatro que o Express o reconhece. Só é chamado quando um pedido acaba num erro, e por isso regista-se no fim do `server.js`, depois das rotas e do middleware final:

```mermaid
flowchart TD
    P["Um pedido"] --> J["express.json()<br/>lê o corpo"]
    J --> E["GET /api/estado"]
    E --> A["O router das atrações<br/>/api/atracoes"]
    A --> F["O middleware final<br/>404 Rota não encontrada"]
    J -. "o corpo não é JSON" .-> ME["O middleware de erros<br/>400 ou 500, em JSON"]
    A -. "um erro numa função do controller" .-> ME
```

O diagrama mostra a ordem do `server.js`. Um pedido percorre-o de cima para baixo e para na primeira peça que responde. O que nenhuma rota atende chega ao middleware final, com 404. O que acaba num erro salta as peças normais e vai direito ao middleware de erros. O `server.js` completo está no exemplo [a API com o CRUD](../exemplos/acesso-a-dados/parque-api-com-crud/README.md).

O middleware de erros do parque trata três casos: o corpo que não é JSON, as regras do schema e todos os outros erros.

```js
// Middleware de erros: o Express só o chama quando um pedido acabou num erro,
// e reconhece-o pelos quatro parâmetros. Responde sempre em JSON, sem
// pormenores internos.
app.use((erro, req, res, next) => {
  // O express.json() não conseguiu ler o corpo: o texto não era JSON.
  if (erro.type === "entity.parse.failed") {
    res.status(400).json({ erro: "O corpo do pedido não é JSON válido" });
    return;
  }
  // Uma ou mais regras do schema falharam. O erro traz, em erro.errors, um
  // objeto com um campo por cada regra que falhou, e cada um tem a mensagem
  // que escreveste no schema. A resposta junta-as todas num só texto.
  if (erro.name === "ValidationError") {
    const mensagens = Object.values(erro.errors).map((falha) => falha.message);
    res.status(400).json({ erro: mensagens.join(". ") });
    return;
  }
  // Qualquer outro erro é um problema do servidor, e não de quem pediu.
  // A razão fica no terminal, para quem programa; o cliente recebe só o 500.
  console.error(`Erro interno: ${erro.message}`);
  res.status(500).json({ erro: "Erro interno do servidor" });
});
```

Prevê o que a API responde a um `POST /api/atracoes` com `{ "nome": "Tornado", "categoria": "Radical", "fila": -1, "lugares": 16, "precoCentimos": 350 }`. E com o mesmo corpo, mas com `"categoria": "Molhada"`?

O primeiro dá 400 com `{"erro":"A fila não pode ser negativa"}`, e o segundo 400 com `{"erro":"A categoria tem de ser Radical, Calma ou Terror. A fila não pode ser negativa"}`. Os dois corpos passam a lista fechada, porque os campos e os tipos estão certos. O schema recusa-os, e o middleware reconhece o erro pelo nome, `ValidationError`. O `Object.values(erro.errors)` dá a lista das entradas, uma por campo recusado, o `map` tira de cada uma a mensagem e o `join(". ")` junta-as num só texto.

A resposta 500 não leva a mensagem do erro. Uma mensagem interna pode ter o nome de uma coleção, de um ficheiro ou um pedaço de uma consulta. Quem usa a aplicação não precisa disso, e quem a quer atacar agradece.

<details>
<summary>Para ires mais longe: a ordem das mensagens</summary>

Quando várias regras falham, a ordem das mensagens é a que o Mongoose escolhe, e nem sempre é a dos campos do schema. Com o corpo `{}`, a resposta começa por `O preço é obrigatório` e acaba em `O nome é obrigatório`. O texto tem as mensagens todas, e é isso que interessa a quem pediu.

</details>

### Alterar um documento pede duas opções

A Montanha-russa Vertigem tinha 30 pessoas na fila, e chegaram mais 5. O `PATCH /api/atracoes/:id` dela leva só `{ "fila": 35 }`, e os outros campos ficam como estão.

O controller faz as verificações que já conheces, pela ordem do contrato: a forma do `id` e a lista fechada. Junta uma nova. Um corpo `{}` passa a lista fechada, porque não traz nenhum campo errado, mas também não traz nada para alterar, e o contrato pede pelo menos um:

```js
/** PATCH /api/atracoes/:id, com os campos a alterar no corpo, em JSON */
export async function alterar(req, res) {
  const id = req.params.id;
  if (!eIdentificador(id)) {
    res.status(400).json({ erro: "O identificador da atração tem de ter 24 carateres, de 0 a 9 e de a a f" });
    return;
  }
  const leitura = lerCamposDaAtracao(req.body);
  if (leitura.erro) {
    res.status(400).json({ erro: leitura.erro });
    return;
  }
  if (Object.keys(leitura.dados).length === 0) {
    res.status(400).json({ erro: "O pedido não traz nenhum campo para alterar" });
    return;
  }
  const atracao = await alterarAtracao(id, leitura.dados);
  if (atracao === null) {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  res.json(atracao);
}
```

O repository usa o `findByIdAndUpdate`, que procura a atração pelo `_id` e muda os campos recebidos. Escrito só com os dois primeiros argumentos, `Atracao.findByIdAndUpdate(id, dados)`, tem duas surpresas, e cada uma vê-se num pedido:

| O `PATCH` | A resposta | No Atlas | Porquê |
| --- | --- | --- | --- |
| `{ "fila": 35 }` | 200, com `"fila":30` | a fila é 35 | por omissão, a função devolve o documento como estava antes da alteração |
| `{ "fila": -5 }` | 200, com `"fila":35` | a fila é -5 | por omissão, o Mongoose só verifica as regras do schema quando cria um documento |

As duas resolvem-se com opções, num terceiro argumento. Para as encontrar, abre-se a documentação do Mongoose na página do `Model.findByIdAndUpdate()`, a da versão que tens instalada. O comando `npm ls mongoose`, na pasta do projeto, mostra qual é. A lista das opções tem as duas que fazem falta. O `returnDocument`, com o valor `"after"`, devolve o documento depois da alteração. O `runValidators`, com `true`, faz correr as regras do schema sobre os campos alterados.

```js
/**
 * Altera os campos recebidos de uma atração, e deixa os outros como estão.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado
 * @param {object} dados os campos a alterar, só os da lista do controller
 * @returns {Promise<object | null>} a atração depois da alteração, ou null se não existir
 */
export async function alterarPorId(id, dados) {
  // Sem as duas opções, o findByIdAndUpdate devolvia a atração como estava
  // antes da alteração, e não verificava as regras do schema, que por omissão
  // só correm quando um documento é criado.
  const atracao = await Atracao.findByIdAndUpdate(id, dados, {
    returnDocument: "after",
    runValidators: true,
  });
  return atracao;
}
```

O service passa os dados ao repository, como na criação, e a rota junta-se ao router com `router.patch("/:id", alterar);`:

```js
/**
 * Altera os campos recebidos de uma atração.
 * @param {string} id um identificador já verificado pelo controller
 * @param {object} dados os campos a alterar, já com o tipo verificado
 * @returns {Promise<object | null>} a atração alterada, ou null se não existir
 */
export async function alterarAtracao(id, dados) {
  const atracao = await alterarPorId(id, dados);
  return atracao;
}
```

Com as duas opções, o `PATCH` com `{ "fila": -5 }` responde 400, com `{"erro":"A fila não pode ser negativa"}`, pelo mesmo middleware de erros do `POST`, e a fila no Atlas não muda.

## Parte 3: Apagar com cuidado e guardar só o necessário

Uma atração apagada não volta. Esta parte trata da regra que decide se uma atração pode sair, de como se apagam muitas sem surpresas e dos cuidados com os dados das pessoas.

### Uma regra que precisa da base fica no service

Uma atração só sai do mapa com a fila vazia. Enquanto houver gente à espera, apagá-la deixava essas pessoas numa fila para nada.

Esta regra não cabe no schema, que verifica os valores que se vão escrever, e um `DELETE` não escreve nada. Para a aplicar, é preciso ir à base ver a fila de agora. Uma regra que precisa do estado dos dados fica no service, que pede esse estado ao repository:

```js
/**
 * Apaga uma atração, se a regra do parque o deixar.
 * @param {string} id um identificador já verificado pelo controller
 * @returns {Promise<string>} o que aconteceu: "apagada", "nao-existe" ou "tem-fila"
 */
export async function apagarAtracao(id) {
  const atracao = await procurarPorId(id);
  if (atracao === null) {
    return "nao-existe";
  }
  // Regra do parque: uma atração só sai do mapa com a fila vazia. Enquanto
  // houver gente à espera, não se apaga.
  if (atracao.fila > 0) {
    return "tem-fila";
  }
  await apagarPorId(id);
  return "apagada";
}
```

O service só apaga no terceiro caso, e não escolhe códigos HTTP: diz o que aconteceu com uma palavra, `"nao-existe"`, `"tem-fila"` ou `"apagada"`. O controller traduz cada palavra num código:

```js
/** DELETE /api/atracoes/:id */
export async function apagar(req, res) {
  const id = req.params.id;
  if (!eIdentificador(id)) {
    res.status(400).json({ erro: "O identificador da atração tem de ter 24 carateres, de 0 a 9 e de a a f" });
    return;
  }
  const resultado = await apagarAtracao(id);
  if (resultado === "nao-existe") {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  if (resultado === "tem-fila") {
    res.status(409).json({ erro: "Não se pode apagar uma atração que ainda tem gente na fila" });
    return;
  }
  // 204: a atração foi apagada, e a resposta não tem corpo.
  res.status(204).end();
}
```

Prevê o que respondem estes dois pedidos, na base de teste acabada de reconstruir. O primeiro é o `DELETE` da Montanha-russa Vertigem, que tem 30 pessoas na fila; o segundo, o da Torre de queda, que não tem ninguém. E se repetires o segundo?

| Pedido | O que o service encontra | O que devolve | Código e resposta |
| --- | --- | --- | --- |
| `DELETE` da Montanha-russa | a atração, com `fila` 30 | `"tem-fila"` | 409, com `{"erro":"Não se pode apagar uma atração que ainda tem gente na fila"}` |
| `DELETE` da Torre de queda | a atração, com `fila` 0 | `"apagada"` | 204, sem corpo |
| o mesmo, outra vez | `null` | `"nao-existe"` | 404, com `{"erro":"Não existe a atração ..."}` e o `_id` da Torre |

A Montanha-russa continua na base. No 204, o `end()` termina a resposta sem escrever nada, ao contrário do `json`.

No repository, o `findByIdAndDelete` apaga o documento com aquele `_id`:

```js
/**
 * Apaga uma atração.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado
 * @returns {Promise<void>} cumprida quando a atração foi apagada
 */
export async function apagarPorId(id) {
  await Atracao.findByIdAndDelete(id);
}
```

Com as três rotas novas, o router fica assim:

```js check
// src/rotas/atracoes.rotas.js: que pedido vai para que função do controller.
// Os caminhos são relativos ao sítio onde este router é montado, em server.js:
// "/" quer dizer /api/atracoes, e "/:id" quer dizer /api/atracoes/:id.
import express from "express";
import { listar, filasLongas, obter, criar, alterar, apagar } from "../controllers/atracoes.controller.js";

const router = express.Router();

router.get("/", listar);
// O caminho fixo vem antes do caminho com parâmetro. Ao contrário,
// /filas-longas seria tratado como um :id, e daria 400.
router.get("/filas-longas", filasLongas);
router.get("/:id", obter);
router.post("/", criar);
router.patch("/:id", alterar);
router.delete("/:id", apagar);

export default router;
```

Com o service, as regras do tema ficam repartidas por três sítios, cada um com o que pode garantir:

| Onde | O que verifica | No parque | Quando falha |
| --- | --- | --- | --- |
| Controller | A forma do pedido, sem ir à base | O `_id` com 24 carateres, os campos da lista e o tipo de cada um | 400 |
| Schema do modelo | Os valores de cada campo, quando se cria uma atração e nas alterações com o `runValidators` | O nome obrigatório, as três categorias, a fila 0 ou mais | 400, pelo middleware de erros |
| Service | As regras que precisam do estado dos dados | Uma atração com gente na fila não se apaga | 409 |

Cada regra fica num só sítio. Duas cópias da mesma regra, em camadas diferentes, acabam por ficar diferentes uma da outra.

<details>
<summary>Para ires mais longe: dois pedidos ao mesmo tempo</summary>

Entre o `procurarPorId` e o `apagarPorId` passa um instante. Se, nesse instante, outro pedido mudasse a fila da atração, o service apagava uma atração que já tinha gente à espera. Num jogo com uma só pessoa a gerir o parque, não acontece. Numa aplicação com muitos utilizadores ao mesmo tempo, a verificação e o apagar fazem-se numa só operação da base de dados.

</details>

### Antes de apagar muitos, vê o que o filtro escolhe

O `deleteMany`, que usaste no seed, apaga todos os documentos que cumprem um filtro, e o `updateMany` faz o mesmo para alterar. Um filtro errado faz estragos, e o `deleteMany({})`, com o filtro vazio, apaga a coleção inteira.

Por isso, antes de mudar ou apagar vários documentos, o mesmo filtro corre primeiro num `find`, ou num `countDocuments`, que só os conta, e vê-se o que ele escolhe. Só depois corre o `deleteMany` ou o `updateMany`, com o mesmo filtro, e na base de teste, que o seed reconstrói.

Imagina que o parque passa a ser só para famílias, sem atrações de terror. Apagar uma categoria inteira não é um pedido da API: é uma operação que se faz uma vez, à parte, como o seed. Faz-se com um script que primeiro mostra e só apaga quando se lhe junta `--apagar` no fim do comando. A categoria também vem do comando, pelo `process.argv`:

```js check
// src/apagar-categoria.js: apaga da base de teste as atrações de uma categoria.
// Corre-se à parte, como o seed, com a categoria no fim do comando:
//   node --env-file=.env src/apagar-categoria.js Terror
// Mostra primeiro o que o filtro escolhe, e só apaga quando lhe juntas --apagar.
import mongoose from "mongoose";
import { ligarBaseDeDados } from "./db/mongoose.js";
import { Atracao } from "./models/atracao.model.js";

// O process.argv é a lista das palavras do comando: o node, o caminho do
// script e, a partir da terceira posição, o que escreveste a seguir.
const categoria = process.argv[2];
const confirmado = process.argv.includes("--apagar");

try {
  await ligarBaseDeDados();
  const nomeDaBase = mongoose.connection.name;
  if (!nomeDaBase.endsWith("-teste")) {
    console.error(`Este script só corre numa base de teste, e esta é a ${nomeDaBase}.`);
  } else if (categoria === undefined || categoria === "--apagar") {
    console.error("Falta a categoria: node --env-file=.env src/apagar-categoria.js Terror");
  } else {
    // Primeiro, ver o que vai mudar: o mesmo filtro, num find.
    const filtro = { categoria: categoria };
    const escolhidas = await Atracao.find(filtro);
    console.log(`O filtro escolhe ${escolhidas.length} atrações.`);
    for (const atracao of escolhidas) {
      console.log(`  ${atracao.nome}`);
    }
    if (!confirmado) {
      console.log("Nada foi apagado. Para apagar, corre o mesmo comando com --apagar no fim.");
    } else {
      // Depois, apagar com o mesmo filtro, e confirmar quantas saíram.
      const resultado = await Atracao.deleteMany(filtro);
      console.log(`Apagadas ${resultado.deletedCount} atrações`);
    }
  }
} catch (erro) {
  console.error(`O script falhou: ${erro.message}`);
}

await mongoose.disconnect();
```

Prevê o que o script escreve com `node --env-file=.env src/apagar-categoria.js Terror`, na base de teste reconstruída. E se correres o mesmo comando com `--apagar` no fim, e depois outra vez sem ele?

Da primeira vez, escreve isto, e nada é apagado:

```text
Ligada à base de dados parque-teste
O filtro escolhe 2 atrações.
  Casa assombrada
  Mina abandonada
Nada foi apagado. Para apagar, corre o mesmo comando com --apagar no fim.
```

Com o `--apagar`, as mesmas linhas até aos dois nomes, e no fim `Apagadas 2 atrações`. Da terceira vez, `O filtro escolhe 0 atrações.` O número que o `find` mostrou e o `deletedCount` do `deleteMany` são iguais, e é isso que confirma que se apagou o que se viu. O filtro está numa só variável, `filtro`, para os dois usarem exatamente o mesmo.

Repara que a Casa assombrada e a Mina abandonada têm gente na fila, e o script apaga-as. O script fala com o modelo e não passa pelo service, onde está a regra da fila: as regras do service só protegem os pedidos que passam por ele. Por isso, um script destes corre na base de teste, e com jogadores a sério primeiro esvaziavam-se as filas.

### Só se guarda o dado pessoal que um ecrã usa

O parque guarda atrações, mas muitas aplicações guardam também informação sobre pessoas: clientes, alunos, jogadores. Essa informação tem regras próprias, que valem também para ti, enquanto programas.

Um **dado pessoal** é qualquer informação sobre uma pessoa identificada, ou que se pode identificar. O nome e o email são dados pessoais, e também uma fotografia, a morada, o número de telefone ou o endereço IP de um computador. O número de aluno também é, mesmo sem o nome ao lado, porque quem tiver a lista da turma descobre de quem é.

O **RGPD**, o Regulamento Geral sobre a Proteção de Dados, é a lei da União Europeia que diz como se podem recolher e guardar dados pessoais. Em Portugal, quem verifica se é cumprido é a Comissão Nacional de Proteção de Dados, a CNPD. Para quem programa, há três ideias do RGPD que mudam o código.

A primeira é guardar só o necessário. Antes de pôr um campo num schema, pergunta que ecrã ou que relatório o vai usar, e se nenhum o usa, não se guarda. As reservas da sala de estudo da biblioteca precisam do nome e da turma de quem reserva, para o funcionário confirmar à porta. Não precisam da morada nem da data de nascimento. Um dado que não se guarda não se perde, não se rouba e não se tem de proteger.

A segunda é saber quem acede. Quem tem a cadeia de ligação entra na base. Quem tem acesso ao teu projeto do Atlas vê os dados: tu e o professor, com o papel de leitura que lhe deste. Uma resposta da API também é um acesso. Se o ecrã só mostra o nome de um jogador, a API não devolve o email dele, mesmo que o tenha guardado.

A terceira é o motivo dos dados fictícios. Num projeto da escola, a base está num cluster gratuito, a palavra-passe passa pelo teu computador e o ecrã vê-se no projetor. Não é um sistema preparado para dados de pessoas verdadeiras. Por isso, a tua aplicação usa dados inventados, ou nomes que toda a gente conhece, como títulos de filmes. Nunca usa os nomes, os números ou os emails dos teus colegas.

## Exemplo guiado: arrancar uma volta

O problema: a Casa assombrada tem 9 pessoas na fila e 6 lugares, e arranca uma volta. As pessoas que entram saem da fila. Não entra mais gente do que os lugares, e a fila nunca fica negativa.

### Passo 1: o contrato

Antes do código, decide-se o pedido. Uma volta não é alterar uma atração à mão, é uma ação com regras próprias. Um `PATCH` com `{ "fila": 3 }` mudava a fila, mas quem pede tinha de fazer a conta e de saber quanta gente havia nesse momento. Fica melhor um pedido próprio, que recebe só as pessoas que entram, e é a API que faz a conta e aplica as regras.

| Pedido | Corpo | Respostas |
| --- | --- | --- |
| `POST /api/atracoes/:id/voltas` | `{ "pessoas": 6 }`, com um número inteiro, 1 ou mais, e nenhum outro campo | 200 com a atração depois da volta; 400 se o `id` ou o corpo não forem válidos; 404 se a atração não existir; 409 se as pessoas não couberem, ou se não houver tantas na fila |

É um `POST`, porque cada volta é um acontecimento novo, e duas voltas iguais tiram o dobro das pessoas da fila. Responde 200, e não 201, porque a API não guarda a volta como um documento novo: altera a atração que já existe. E o 409 é o do contrato: o pedido de seis pessoas está bem escrito, e passa mais tarde, quando chegar mais gente à fila. Com mais pessoas do que lugares também é um 409, porque a resposta depende da atração que está na base: o mesmo pedido passava numa com mais lugares.

### Passo 2: em que camada fica cada parte

Antes de escrever, reparte-se o trabalho:

| O que é preciso | Porquê | Camada |
| --- | --- | --- |
| O `id` com a forma de um ObjectId | É a forma do pedido | Controller |
| O corpo só com as `pessoas`, inteiras e 1 ou mais | As pessoas são um valor do pedido, e não um campo da atração: o schema não as conhece | Controller |
| As pessoas têm de caber nos lugares e de estar na fila | São regras do parque, e precisam da atração como ela está agora | Service |
| Ler a atração e mudar a fila | É uma consulta e uma alteração na base | Repository |

O repository não precisa de nada de novo. A `procurarPorId` lê a atração, e a `alterarPorId` muda a fila, com as regras do schema a correr. É a vantagem das camadas: uma regra nova reutiliza o acesso à base que já existe.

### Passo 3: o service

No `atracoes.service.js`, a seguir à `apagarAtracao`:

```js
/**
 * Arranca uma volta de uma atração: as pessoas que entram saem da fila.
 * @param {string} id um identificador já verificado pelo controller
 * @param {number} pessoas um inteiro, 1 ou mais, já verificado pelo controller
 * @returns {Promise<object>} { resultado } com "arrancou", "nao-existe", "nao-cabem" ou
 *   "fila-curta"; com "arrancou", também a atração depois da volta; com os dois
 *   últimos, os lugares ou a fila que havia
 */
export async function arrancarVolta(id, pessoas) {
  const atracao = await procurarPorId(id);
  if (atracao === null) {
    return { resultado: "nao-existe" };
  }
  // Regra do parque: numa volta não entra mais gente do que os lugares.
  if (pessoas > atracao.lugares) {
    return { resultado: "nao-cabem", lugares: atracao.lugares };
  }
  // Regra do parque: só entra quem está na fila, e a fila nunca fica negativa.
  if (pessoas > atracao.fila) {
    return { resultado: "fila-curta", fila: atracao.fila };
  }
  const depois = await alterarPorId(id, { fila: atracao.fila - pessoas });
  return { resultado: "arrancou", atracao: depois };
}
```

O service tem de dizer quatro coisas diferentes e, em três delas, de devolver dados: a atração depois da volta, os lugares ou a fila. Uma só palavra já não chega, por isso devolve um objeto, com a palavra em `resultado` e os dados que fizerem falta.

### Passo 4: o controller e a rota

No `atracoes.controller.js`, a `arrancarVolta` junta-se ao `import` do service, e a função `arrancar` vai a seguir à `apagar`:

```js
/** POST /api/atracoes/:id/voltas, com as pessoas que entram no corpo, em JSON */
export async function arrancar(req, res) {
  const id = req.params.id;
  if (!eIdentificador(id)) {
    res.status(400).json({ erro: "O identificador da atração tem de ter 24 carateres, de 0 a 9 e de a a f" });
    return;
  }
  // O corpo de uma volta tem um só campo, as pessoas. A lista fechada,
  // aqui, tem um nome só.
  const corpo = req.body;
  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    res.status(400).json({ erro: "O corpo do pedido tem de ser um objeto JSON" });
    return;
  }
  const campos = Object.keys(corpo);
  if (campos.length !== 1 || campos[0] !== "pessoas") {
    res.status(400).json({ erro: "O corpo de uma volta tem só o campo pessoas" });
    return;
  }
  // As pessoas não são um campo da atração, e o schema não as conhece.
  // Por isso, o controller verifica o tipo e o limite.
  if (!Number.isInteger(corpo.pessoas) || corpo.pessoas < 1) {
    res.status(400).json({ erro: "As pessoas têm de ser um número inteiro, 1 ou mais" });
    return;
  }
  const volta = await arrancarVolta(id, corpo.pessoas);
  if (volta.resultado === "nao-existe") {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  if (volta.resultado === "nao-cabem") {
    res.status(409).json({ erro: `Não cabem todos: uma volta tem ${volta.lugares} lugares, e o pedido traz ${corpo.pessoas}` });
    return;
  }
  if (volta.resultado === "fila-curta") {
    res.status(409).json({ erro: `Não há tanta gente: a fila tem ${volta.fila}, e o pedido traz ${corpo.pessoas}` });
    return;
  }
  res.json(volta.atracao);
}
```

No router, a `arrancar` junta-se ao `import` do controller, e a rota fica com o caminho `/:id/voltas`:

```js
router.post("/:id/voltas", arrancar);
```

### Passo 5: verificar

Reconstrói-se a base de teste com o seed, e liga-se a API. Na consola do browser, numa página da API, cola-se primeiro a função `pedir`, de [O corpo do pedido chega em `req.body`](#o-corpo-do-pedido-chega-em-reqbody). Depois, guarda-se numa variável o `_id` da Casa assombrada, para não o escrever em cada pedido. O `_id` lê-se na lista de `/api/atracoes`, e o teu é diferente deste:

```js
const casa = "6ae50e2d85dbd5b39ccc134a";
```

Os pedidos fazem-se pela ordem desta lista. O caminho de cada um escreve-se entre acentos graves, com o `${casa}` no lugar do `_id`, como as mensagens com valores do controller:

```js
await pedir("POST", `/api/atracoes/${casa}/voltas`, { pessoas: 6 });
await pedir("POST", `/api/atracoes/${casa}/voltas`, { pessoas: 6 });
await pedir("POST", `/api/atracoes/${casa}/voltas`, { pessoas: 3 });
await pedir("POST", `/api/atracoes/${casa}/voltas`, { pessoas: 7 });
await pedir("POST", `/api/atracoes/${casa}/voltas`, { pessoas: 0 });
await pedir("POST", `/api/atracoes/${casa}/voltas`, { pessoas: "1" });
await pedir("POST", `/api/atracoes/${casa}/voltas`, { pessoas: 1, preco: 5 });
await pedir("POST", "/api/atracoes/000000000000000000000000/voltas", { pessoas: 1 });
await pedir("POST", "/api/atracoes/abc/voltas", { pessoas: 1 });
```

Prevê o código de cada pedido antes de o fazer, e compara com esta tabela:

| Pedido | O que se experimenta | A fila antes | Código e resposta |
| ---: | --- | ---: | --- |
| 1 | Uma volta cheia, com 6 pessoas em 6 lugares | 9 | 200, com a atração e `"fila":3` |
| 2 | A mesma volta, agora com 3 pessoas na fila | 3 | 409, com `{"erro":"Não há tanta gente: a fila tem 3, e o pedido traz 6"}` |
| 3 | As 3 pessoas que sobram | 3 | 200, com `"fila":0` |
| 4 | Mais pessoas do que lugares | 0 | 409, com `{"erro":"Não cabem todos: uma volta tem 6 lugares, e o pedido traz 7"}` |
| 5 | Uma volta sem ninguém | 0 | 400, com `{"erro":"As pessoas têm de ser um número inteiro, 1 ou mais"}` |
| 6 | As pessoas em texto | 0 | 400, com a mesma mensagem |
| 7 | Um campo a mais | 0 | 400, com `{"erro":"O corpo de uma volta tem só o campo pessoas"}` |
| 8 | Um `_id` que não existe | não se aplica | 404, com `{"erro":"Não existe a atração 000000000000000000000000"}` |
| 9 | Um `_id` mal escrito | não se aplica | 400, com a mensagem do identificador |

Nos pedidos que dão erro, a consola mostra também uma linha a vermelho, `Failed to load resource`. É o browser a avisar que o código da resposta é de erro, e a linha que interessa é a que a `pedir` escreve.

Os pedidos 1 e 3 são os valores de fronteira, um de cada regra. No 1, entram tantas pessoas como os lugares, e a regra deixa, porque `6 > 6` é falso. No 3, a fila fica exatamente a zero, porque `3 > 3` também é falso. Com o `>=` no lugar do `>`, no service, nenhuma volta arrancava cheia nem esvaziava a fila.

A última verificação faz-se no Atlas, e não na API. Na base `parque-teste`, a Casa assombrada tem `fila: 0`. A API disse que a volta arrancou, e a base confirma. Quando uma resposta da API diz que alterou alguma coisa, confirma na base pelo menos uma vez. É a forma de saber que a API não está só a dizer o que esperavas.

## Erros frequentes

### Um pedido com um `_id` que funcionava dá 404

A resposta é `{"erro":"Não existe a atração ..."}`, com um `_id` que usaste há pouco. Entretanto correste o seed, que apaga as atrações e as insere outra vez, com `_id` novos. Lê os `_id` outra vez na lista de `/api/atracoes`.

### O POST responde que o corpo tem de ser um objeto JSON, e o corpo está certo

O corpo chegou, mas o `req.body` ficou `undefined`. Há duas causas. Uma é faltar o `app.use(express.json())` no `server.js`, ou estar depois do `app.use` das rotas. O middleware só lê o corpo dos pedidos que passam por ele antes de chegarem às rotas. A outra é o pedido não trazer o cabeçalho `Content-Type: application/json`, e sem ele o `express.json()` não lê o corpo. A função `pedir` junta-o sempre que há corpo.

### Aparece no terminal um aviso sobre a opção new

O terminal mostra este aviso depois de um `PATCH`:

```text
[MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
```

O teu repository usa `new: true`, uma opção mais antiga, que muitos tutoriais na internet ainda mostram. Faz o mesmo que o `returnDocument: "after"`, mas o Mongoose 9 marca-a como obsoleta, e o aviso fala do `findOneAndUpdate` porque o `findByIdAndUpdate` o usa por dentro. Troca-a pelo `returnDocument: "after"`.

### Uma resposta de erro vem numa página HTML, e não em JSON

Um corpo que não é JSON dá 400, e uma regra do schema que falha dá 500. Os dois vêm numa página HTML, com as linhas do erro e os caminhos dos teus ficheiros. O middleware de erros não existe, ou não tem os quatro parâmetros. Com três, `(erro, req, res)`, o Express trata-o como um middleware normal, e os erros vão para o tratamento do próprio Express. Confirma que o middleware tem os quatro, `(erro, req, res, next)`, mesmo sem usar o `next`, e que está depois das rotas.

## Palavras novas deste guia

- CRUD: as quatro operações de quem guarda dados: criar, ler, alterar e apagar.
- Bundle: o conjunto de ficheiros da interface que o browser descarrega, e que qualquer pessoa pode ler.
- Base de teste: uma base de dados com dados conhecidos, só para experiências, que um script reconstrói.
- Corpo do pedido: a parte de um pedido que leva dados, depois do endereço e dos cabeçalhos; o `express.json()` lê-o e guarda-o em `req.body`.
- Cabeçalho: uma linha de informação que acompanha um pedido ou uma resposta, como o `Content-Type`.
- Lista fechada: a lista dos campos que um pedido pode trazer; tudo o resto é recusado.
- Domínio: o assunto de que a aplicação trata. As regras de domínio dizem o que faz sentido para ele.
- Middleware de erros: um middleware com quatro parâmetros, que o Express só chama quando um pedido acabou num erro.
- 201, 204 e 409: criado; correu bem, sem corpo; conflito com o estado dos dados.
- Dado pessoal: qualquer informação sobre uma pessoa identificada, ou que se pode identificar.
- RGPD: o Regulamento Geral sobre a Proteção de Dados, a lei da União Europeia sobre os dados pessoais.

## O que vem a seguir

O tema seguinte é Queries e paginação, em que a lista das atrações ganha pesquisa, ordenação e páginas, sem aceitar operadores que ninguém previu.

## Para saber mais

- [Validação no Mongoose](https://mongoosejs.com/docs/validation.html), em inglês: todas as regras que um schema aceita, e as validações nas alterações, com o `runValidators`.
- [A página do Model, na documentação do Mongoose](https://mongoosejs.com/docs/api/model.html), em inglês: o `create`, o `findById`, o `findByIdAndUpdate` e o `findByIdAndDelete`, cada um com as suas opções.
- [Códigos de estado HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status), na documentação da Mozilla, em inglês: o 201, o 204, o 409 e o 500, com os outros.
- [Comissão Nacional de Proteção de Dados](https://www.cnpd.pt/), em português: o que é o RGPD e o que diz sobre os direitos de cada pessoa.

![Rodapé](../imagens/rodape.png)
