![Cabeçalho](../imagens/cabecalho.png)

# Integração React e formulários

Neste guia, o teu parque ganha um painel em React que usa a API: as filas das atrações, página a página, e um formulário para construir uma atração. Vês porque é que o browser não deixa o painel ler as respostas da API, e como a API lhe dá licença. Depois, a página mostra que está à espera ou que falhou, e o formulário verifica-se no browser e no servidor.

Usa o estado, o `useEffect` com o `fetch` e os formulários controlados do React do 11.º ano, e a lista paginada do tema 06. Rever: [Padrão de estados com status](https://github.com/NunoMACastro/edu-docs-2ig-js-guias-2526/blob/8cf6ade3cf3d4508ea0fb4fbc5b2bedb29869a8f/React/08_useEffect_e_dados.md#5-essencial-padrão-de-estados-com-status), [Submissão e validação simples](https://github.com/NunoMACastro/edu-docs-2ig-js-guias-2526/blob/8cf6ade3cf3d4508ea0fb4fbc5b2bedb29869a8f/React/06_formularios_controlados.md#3-essencial-submissão-e-validação-simples), [Todos os erros da API têm a mesma forma](04-api-express-e-contratos.md#todos-os-erros-da-api-têm-a-mesma-forma) e [O contrato diz como se pede uma página](06-queries-e-paginacao.md#o-contrato-diz-como-se-pede-uma-página). Para praticar: [laboratório](laboratorios/07-integracao-react-e-formularios-laboratorio.md) e [ficha de exercícios](exercicios/07-integracao-react-e-formularios-exercicios.md).

## Neste guia

1. [Parte 1: O painel e a API](#parte-1-o-painel-e-a-api)
2. [Parte 2: A lista que espera pela API](#parte-2-a-lista-que-espera-pela-api)
3. [Parte 3: O formulário](#parte-3-o-formulário)
4. [Exemplo guiado: o painel do parque](#exemplo-guiado-o-painel-do-parque)

## Parte 1: O painel e a API

O painel é um programa à parte, feito com o Vite, e corre ao lado da API do tema 06. Os dois passam a conversar, e tudo o que fala com a API fica num só ficheiro do painel.

### O browser recusa pedidos de outra origem

Com a API ligada na porta 3000 e o painel ligado pelo Vite na porta 5173, o painel faz o primeiro pedido. Na consola do browser, na página do painel, escreve-se:

```js
await fetch("http://localhost:3000/api/atracoes");
```

O pedido não dá a lista. A consola escreve, a vermelho, entre outras linhas:

```text
Access to fetch at 'http://localhost:3000/api/atracoes' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
Uncaught TypeError: Failed to fetch
```

A primeira linha diz que o acesso foi bloqueado. A API recebeu o pedido e respondeu com a página das atrações, como sempre. Quem não deixou o painel ler a resposta foi o browser.

O browser olha para a **origem** de cada página: o protocolo, o nome do computador e a porta, como `http://localhost:5173`. Uma página só pode ler as respostas de pedidos à sua própria origem. Basta uma das três partes ser diferente para serem duas origens:

| A página | O pedido | A mesma origem? |
| --- | --- | --- |
| `http://localhost:5173` | `http://localhost:3000/api/atracoes` | não: muda a porta |
| `https://parque.example` | `https://api.parque.example/atracoes` | não: muda o nome |
| `https://parque.example/mapa` | `https://parque.example/api/atracoes` | sim: só muda o caminho, que não conta |

A regra protege quem usa o browser. Um site qualquer, aberto noutro separador, não consegue ler as respostas de outros sites onde a pessoa tem sessão iniciada.

Para o painel poder ler as respostas, a API diz ao browser que confia na origem dele, num cabeçalho da resposta. A esta licença dada pelo servidor chama-se **CORS**, do inglês Cross-Origin Resource Sharing, a partilha de recursos entre origens. No parque, é um middleware no `server.js`, logo a seguir a `const app = express();`:

```js
// A origem do painel: o endereço que o Vite lhe dá. Uma origem é o protocolo,
// o nome do computador e a porta, e http://localhost:5174 já seria outra.
const ORIGEM_DO_PAINEL = "http://localhost:5173";

// Middleware do CORS, só para os pedidos à API: diz ao browser que a página do
// painel, que vem de outra origem, pode ler as respostas. Não protege a API:
// um programa que não seja um browser ignora estes cabeçalhos.
app.use("/api", (req, res, next) => {
  res.set("Access-Control-Allow-Origin", ORIGEM_DO_PAINEL);
  // Antes de um POST com JSON, ou de um DELETE, o browser pergunta, com um
  // pedido OPTIONS, se o pode enviar. Estes dois cabeçalhos são a resposta:
  // os métodos e os cabeçalhos que a API aceita de outra origem.
  res.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  // A pergunta não segue para as rotas: responde-se aqui, sem corpo.
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
});
```

O `app.use("/api", ...)` faz o middleware correr só para os endereços começados por `/api`, e o `res.set` escreve um cabeçalho na resposta. O primeiro cabeçalho resolve o pedido da lista: com ele, o mesmo `fetch` na consola já não dá erro, e devolve a resposta da API.

```mermaid
sequenceDiagram
    participant P as Página, em localhost:5173
    participant B as Browser
    participant A as API, em localhost:3000
    P->>B: fetch da lista
    B->>A: GET /api/atracoes
    A-->>B: 200, com Access-Control-Allow-Origin
    B->>B: a origem do cabeçalho é a da página?
    B-->>P: se for, entrega a resposta; se não, dá o erro do CORS
```

O diagrama mostra quem decide. O pedido chega sempre à API, e a API responde sempre. É o browser que compara as duas origens e entrega, ou não, a resposta à página.

O erro típico é pensar que o CORS protege a API. Não protege, porque só o browser o cumpre: um script do Node faz o mesmo pedido sem licença nenhuma, e a API responde-lhe. O que entra na base decide-se na API, com a lista fechada dos campos, as regras do schema e as do service. Quem pode fazer pedidos, ninguém o verifica neste projeto.

<details>
<summary>Para ires mais longe: o proxy do Vite</summary>

O Vite pode reencaminhar os pedidos: com a opção `server.proxy` no `vite.config.js`, um `fetch("/api/atracoes")` feito pelo painel vai ao servidor do Vite, que o passa à API. Para o browser, o pedido é à própria origem do painel, e o CORS deixa de ser preciso enquanto se desenvolve. Quando a aplicação for publicada, com o painel e a API em endereços diferentes, o CORS volta a ser preciso.

</details>

### Antes de um POST, o browser pergunta

O middleware tem mais dois cabeçalhos e um `if`, para os pedidos que mudam dados. Antes de um `POST` com um corpo em JSON, ou de um `PATCH` ou de um `DELETE`, o browser envia um **pedido de verificação**, com o método `OPTIONS`. Pergunta se a API aceita esse método e o cabeçalho `Content-Type` vindos desta origem, e só envia o pedido verdadeiro se a resposta disser que sim:

```mermaid
sequenceDiagram
    participant B as Browser, no painel
    participant A as API
    B->>A: OPTIONS /api/atracoes
    A-->>B: 204, com os três cabeçalhos
    B->>A: POST /api/atracoes, com a atração em JSON
    A-->>B: 201, com a atração criada
```

Um só `fetch` dá dois pedidos: a pergunta, que o middleware responde logo, com o 204 e sem corpo, e o `POST`, que segue para as rotas, como sempre. O `Access-Control-Allow-Methods` e o `Access-Control-Allow-Headers` são a resposta à pergunta. Um `GET` simples, como o da lista, vai direto, sem pergunta. O browser guarda a resposta à pergunta durante uns segundos: dois `POST` seguidos podem ter um só `OPTIONS`.

Aqui, uma licença que falta trava mais do que a leitura. Se a resposta à pergunta não tiver o `Content-Type` no `Access-Control-Allow-Headers`, o browser nem chega a enviar o `POST`, e a atração não se cria. O `fetch` falha, com uma mensagem do CORS na consola, e à API só chegou o `OPTIONS`.

### O cliente da API junta os pedidos num só ficheiro

No tema 04, o componente fazia o `fetch`, lia o JSON e via o `resposta.ok`. Num painel com uma lista e um formulário, isto repetia-se em cada componente: o endereço da API, os cabeçalhos, o `JSON.stringify` e a verificação do erro. Se o endereço mudasse, mudava em vários sítios, e cada componente misturava o que se vê no ecrã com os pormenores do HTTP.

A solução é um ficheiro só para os pedidos, o **cliente da API**: um módulo com uma função por pedido do contrato, que os componentes importam. Cada função diz, no comentário por cima dela, o que recebe, o que devolve e o que acontece quando corre mal. No painel, é o `src/api.js`:

```js
// O endereço da API, escrito num só sítio. Não é um segredo: o separador "Rede"
// do browser mostra-o. A cadeia de ligação ao Atlas nunca entra no painel.
const ENDERECO_DA_API = "http://localhost:3000";

/**
 * Faz um pedido à API e devolve o corpo da resposta.
 * @param {string} caminho o caminho do pedido, como "/api/atracoes?pagina=2"
 * @param {object} [opcoes] as opções do fetch: o método, os cabeçalhos e o corpo; sem elas, é um GET
 * @returns {Promise<object>} o corpo da resposta, já como objeto
 * @throws {Error} quando a API não responde, ou responde com um erro; a mensagem é para quem usa o painel
 */
async function pedir(caminho, opcoes) {
  let resposta;
  try {
    resposta = await fetch(ENDERECO_DA_API + caminho, opcoes);
  } catch {
    // O fetch só falha quando não chega resposta nenhuma: a API está parada,
    // a rede caiu ou o browser bloqueou a resposta. O catch não tem parênteses
    // porque o erro não se usa: a mensagem do browser, "Failed to fetch", não
    // diria nada a quem usa o painel, e por isso lança-se outra.
    throw new Error("Não foi possível falar com a API. Confirma que está ligada.");
  }
  const corpo = await resposta.json();
  // Um 400 ou um 404 também são respostas, e com eles o fetch não falha.
  // O resposta.ok só é true nos códigos 2xx, e o contrato põe a razão de um
  // erro em corpo.erro.
  if (!resposta.ok) {
    throw new Error(corpo.erro);
  }
  return corpo;
}

/**
 * Pede uma página da lista das atrações.
 * @param {number} numero o número da página, de 1 para cima
 * @returns {Promise<object>} a página, na forma do contrato: { pagina, limite, total, totalPaginas, atracoes }
 * @throws {Error} quando a API não responde, ou recusa o pedido
 */
export async function listarAtracoes(numero) {
  const pagina = await pedir(`/api/atracoes?pagina=${numero}`);
  return pagina;
}
```

Começa-se a ler pela `listarAtracoes`, que é a que os componentes usam: recebe o número da página e devolve a página da API. O trabalho todo está na `pedir`, que não tem `export`, porque só as funções deste ficheiro a usam. Não é a `pedir` da consola do tema 05: esta recebe as opções do `fetch` e devolve o corpo. Um pedido à API acaba de uma de três maneiras:

```mermaid
flowchart LR
    F["fetch"] -->|não chega resposta| R["lança: Não foi possível falar com a API"]
    F -->|chega resposta| OK{"resposta.ok?"}
    OK -->|sim, 2xx| C["devolve o corpo"]
    OK -->|não, 4xx ou 5xx| E["lança: corpo.erro"]
```

A tabela segue os três fins em três chamadas:

| A chamada | O `fetch` | `resposta.ok` | O que a `pedir` faz |
| --- | --- | --- | --- |
| `listarAtracoes(1)` | 200, com a página | `true` | devolve `{ pagina: 1, limite: 4, total: 8, ... }` |
| `listarAtracoes(0)` | 400, com `{ erro: ... }` | `false` | lança `O parâmetro pagina tem de ser um número inteiro, 1 ou maior` |
| `listarAtracoes(1)`, com a API parada | falha, sem resposta | não chega a ver-se | lança `Não foi possível falar com a API. Confirma que está ligada.` |

Quem chama a `listarAtracoes` escreve um `try` e um `catch`, e no `catch` tem uma mensagem pronta a mostrar, venha de onde vier.

O erro mais comum, já do 11.º ano, é esquecer o `resposta.ok`: sem o `if`, a `pedir` devolvia o `{ erro: ... }` como se fosse uma página.

## Parte 2: A lista que espera pela API

A lista pede a página quando aparece no ecrã, e a resposta demora. Enquanto espera, mostra o que está a acontecer, e muda de página com dois botões.

### Uma lista tem quatro estados

Entre o pedido e a resposta, a lista ainda não tem atrações para mostrar. Se a API estiver parada, a resposta nunca chega. E uma página com a lista vazia é uma resposta normal, que não deve parecer um erro. Uma lista que só sabe desenhar atrações fica em branco nos três casos, e quem usa o painel não sabe se deve esperar, chamar alguém ou mudar de página.

São os quatro estados de uma lista que vem de uma API, e cada um tem o que se mostra no ecrã:

```mermaid
stateDiagram-v2
    state "a carregar" as a_carregar
    state "com dados" as com_dados
    [*] --> a_carregar
    a_carregar --> erro: a pedir lançou um erro
    a_carregar --> vazia: chegou a página, sem atrações
    a_carregar --> com_dados: chegou a página, com atrações
    com_dados --> a_carregar: muda a página ou cria-se uma atração
    vazia --> a_carregar: cria-se uma atração
    erro --> a_carregar: cria-se uma atração
```

A lista começa a carregar, enquanto a resposta não chega. Fica em erro quando a API não responde ou recusa o pedido. Com a resposta, fica vazia, se a página veio sem atrações, ou com dados. Quando muda a página, ou se cria uma atração, volta a carregar.

No componente, o estado do pedido é uma só variável, `estado`, com três valores: `"a-carregar"`, `"erro"` e `"pronta"`. A vazia não precisa de valor próprio, porque se vê na página que chegou: é a pronta com a lista vazia. É a regra do 11.º ano, o que se calcula a partir de um dado não se guarda à parte. Com três variáveis de verdadeiro ou falso, uma para cada estado, podia haver duas verdadeiras ao mesmo tempo, e a página não sabia o que mostrar.

```js
  // O estado do pedido: "a-carregar", "erro" ou "pronta". É um só de cada vez,
  // e por isso uma só variável, e não três verdadeiros ou falsos.
  const [estado, setEstado] = useState("a-carregar");
  const [pagina, setPagina] = useState(null);
  const [mensagem, setMensagem] = useState("");
```

O efeito muda o `estado` antes do pedido e depois da resposta, e o `catch` guarda a mensagem do erro. No fim, a lista de dependências tem dois valores, que as secções seguintes explicam: o `numeroDaPagina` muda com os botões, e o `atracoesCriadas`, com o formulário.

```js
  useEffect(() => {
    async function carregar() {
      setEstado("a-carregar");
      try {
        const resposta = await listarAtracoes(numeroDaPagina);
        setPagina(resposta);
        setEstado("pronta");
      } catch (erro) {
        setMensagem(erro.message);
        setEstado("erro");
      }
    }
    carregar();
  }, [numeroDaPagina, atracoesCriadas]);
```

Depois do efeito, o componente devolve uma coisa diferente para cada estado, de cima para baixo:

```jsx
  if (estado === "a-carregar") {
    return <p>A carregar as atrações...</p>;
  }
  if (estado === "erro") {
    return <p className="erro">{mensagem}</p>;
  }
  // Uma página sem atrações não é um erro: a API respondeu 200, com a lista vazia.
  if (pagina.atracoes.length === 0) {
    return <p>Não há atrações nesta página.</p>;
  }
```

Quando chega ao fim, sobra só a lista com dados, que se desenha com o `map`. A tabela segue as três variáveis nos quatro casos:

| O que aconteceu | `estado` | `pagina` | `mensagem` | O ecrã |
| --- | --- | --- | --- | --- |
| o painel acabou de abrir | `"a-carregar"` | `null` | `""` | `A carregar as atrações...` |
| chegou a página 1 | `"pronta"` | a página, com quatro atrações | `""` | as quatro atrações |
| chegou a página 3, que não existe | `"pronta"` | a página, com `atracoes: []` | `""` | `Não há atrações nesta página.` |
| a API já estava parada quando o painel abriu | `"erro"` | `null` | a da falha de rede | essa mensagem, a vermelho |

A ordem dos `if` conta. Na primeira linha da tabela, a `pagina` ainda é `null`. Com o `if` da lista vazia em primeiro lugar, o `pagina.atracoes` dava `Cannot read properties of null (reading 'atracoes')`, e o painel ficava em branco.

Prevê: com o painel aberto, paras a API e recarregas a página. O que aparece?

Aparece `A carregar as atrações...` durante um instante e, logo a seguir, `Não foi possível falar com a API. Confirma que está ligada.`. O `fetch` falha, a `pedir` lança o seu erro, e o `catch` do efeito põe o estado em `"erro"`.

<details>
<summary>Para ires mais longe: o mesmo pedido duas vezes</summary>

No separador "Rede", quando o painel abre, aparecem dois pedidos iguais à página 1. Em desenvolvimento, o `StrictMode` do `main.jsx` faz o React correr cada efeito duas vezes quando o componente aparece, para apanhar os efeitos que não aguentam correr outra vez. Na versão publicada da aplicação, que se faz com o `npm run build`, o pedido sai uma só vez.

</details>

### A página da lista muda com os botões

A API devolve a página 1 de 2, mas quem usa o painel quer ver a página 2. A resposta já traz o que é preciso para os botões: o número da página e o `totalPaginas`, do contrato do tema 06.

O número da página que se quer ver passa a ser estado do componente, o `numeroDaPagina`, que começa em 1. Os botões "Anterior" e "Seguinte" mudam-no, e o efeito tem o `numeroDaPagina` na lista de dependências, no fim. Assim, sempre que o número muda, o efeito corre outra vez e pede a página nova:

```jsx
      <p>
        Página {pagina.pagina} de {pagina.totalPaginas}
      </p>
      {/* O limite de cima vem da resposta, no totalPaginas; o de baixo é a página 1. */}
      <button type="button" disabled={numeroDaPagina === 1} onClick={() => setNumeroDaPagina(numeroDaPagina - 1)}>
        Anterior
      </button>
      <button
        type="button"
        disabled={numeroDaPagina >= pagina.totalPaginas}
        onClick={() => setNumeroDaPagina(numeroDaPagina + 1)}
      >
        Seguinte
      </button>
```

O `disabled` desliga o botão quando a página não existe: na página 1 não há anterior, e na última não há seguinte. Os botões vão sempre para páginas que a API tem, e o painel nunca pede a página 3 de uma lista de duas.

Um clique no "Seguinte", na página 1, faz este caminho:

| Passo | O que acontece | `numeroDaPagina` | `estado` | O ecrã |
| ---: | --- | ---: | --- | --- |
| 1 | o clique chama `setNumeroDaPagina(2)` | 1 | `"pronta"` | a página 1 |
| 2 | o React desenha o componente outra vez | 2 | `"pronta"` | a página 1, por um instante |
| 3 | o efeito vê que o `numeroDaPagina` mudou, põe o estado em `"a-carregar"` e pede `/api/atracoes?pagina=2` | 2 | `"a-carregar"` | `A carregar as atrações...` |
| 4 | chega a página 2, e o efeito guarda-a | 2 | `"pronta"` | a página 2, com o "Seguinte" desligado |

O clique não pede nada à API: muda o estado. É o efeito que sincroniza o ecrã com a API, sempre que um valor da sua lista muda. O erro típico é esquecer o `numeroDaPagina` na lista: o número muda, e o ecrã fica na página 1.

## Parte 3: O formulário

O painel já lê a lista. Falta criar atrações, com um formulário que se verifica antes de enviar e que mostra a resposta da API.

### Cada campo guarda no estado o que se escreve

O formulário é controlado, como os que fizeste no 11.º ano: quem manda no que cada campo mostra é o estado. Com cinco campos, em vez de cinco estados, há um só, um objeto com um valor por campo:

```js
// Os campos começam vazios, e voltam a ficar vazios depois de criada uma atração.
// Os números também começam como texto, porque é texto que os campos guardam.
const CAMPOS_VAZIOS = { nome: "", categoria: "", fila: "", lugares: "", precoCentimos: "" };
```

Cada campo tem no `value` o seu valor do objeto e, no `onChange`, a mesma função, a `aoMudar`. Este é o da fila:

```jsx
        <label htmlFor="fila">Pessoas na fila {erros.fila && <strong>{erros.fila}</strong>}</label>
        <input id="fila" name="fila" type="number" value={campos.fila} onChange={aoMudar} />
```

A `aoMudar` descobre que campo mudou pelo `name` dele:

```js
  function aoMudar(evento) {
    // Um objeto novo, com todos os campos e o que mudou: o React só volta a
    // desenhar quando o estado é um objeto novo, e não o mesmo alterado.
    setCampos({ ...campos, [evento.target.name]: evento.target.value });
  }
```

O `[evento.target.name]`, entre parênteses retos, usa o valor como nome da propriedade. Se escreveres 30 na fila, com o nome já preenchido, o estado muda duas vezes, uma por tecla:

| Tecla | `name` | `value` | `campos` depois |
| --- | --- | --- | --- |
| `3` | `"fila"` | `"3"` | `{ nome: "Tornado", ..., fila: "3", ... }` |
| `0` | `"fila"` | `"30"` | `{ nome: "Tornado", ..., fila: "30", ... }` |

O valor guardado é sempre texto, também nos campos de números. O erro típico é o `name` não ser igual ao nome no objeto, como `name="Fila"`. A tecla cria uma propriedade nova, `Fila`, a `fila` continua vazia, e o campo parece avariado: escreve-se, e nada aparece. Rever: [Um handler por campo ou um genérico](https://github.com/NunoMACastro/edu-docs-2ig-js-guias-2526/blob/8cf6ade3cf3d4508ea0fb4fbc5b2bedb29869a8f/React/06_formularios_controlados.md#18-um-handler-por-campo-vs-handler-genérico).

### O formulário envia os dados com um POST

Para criar uma atração, até agora, era preciso a consola ou um programa à parte. O painel faz o mesmo pedido a partir do formulário: o envio passa pelo `onSubmit`, com o `preventDefault()`.

O pedido é um `POST` para `/api/atracoes`, com a atração no corpo, em JSON. No cliente da API, a função nova junta ao `fetch` as três coisas que o `POST` precisa:

```js
export async function criarAtracao(atracao) {
  const criada = await pedir("/api/atracoes", {
    method: "POST",
    // Sem este cabeçalho, o express.json() não lê o corpo, e a API responde
    // que o corpo do pedido tem de ser um objeto JSON.
    headers: { "Content-Type": "application/json" },
    // O fetch envia texto: o JSON.stringify transforma o objeto em JSON.
    body: JSON.stringify(atracao),
  });
  return criada;
}
```

A API responde 201, com a atração criada, e a `pedir` devolve-a. É o `POST` que leva o browser a fazer o pedido de verificação da Parte 1.

O contrato do parque diz que a fila, os lugares e o preço são inteiros, e a API recusa `"30"`, entre aspas, com `O campo fila tem de ser um número inteiro`. Por isso, o formulário converte os textos com o `Number` quando constrói a atração a enviar:

```js
    const atracao = {
      nome: campos.nome.trim(),
      categoria: campos.categoria,
      fila: Number(campos.fila),
      lugares: Number(campos.lugares),
      precoCentimos: Number(campos.precoCentimos),
    };
```

Depois de criada a atração, a lista tem de voltar a pedir a página, para a mostrar. A lista e o formulário são dois componentes irmãos, e um não chega ao estado do outro. O que os liga é o pai, o `App`, que guarda um contador, como o `reloadKey` do 11.º ano:

```mermaid
flowchart TD
    A["App<br/>atracoesCriadas"] -->|atracoesCriadas| L["ListaDeAtracoes"]
    A -->|aoCriar| F["FormularioDeAtracao"]
    F -.->|chama aoCriar| A
```

O `App` passa ao formulário a função `aoCriar`, que aumenta o contador `atracoesCriadas`, e passa o contador à lista. O formulário chama a `aoCriar` depois do 201, e a lista, que tem o `atracoesCriadas` na lista de dependências do efeito, pede outra vez a página onde está.

### O botão espera pela resposta

Entre o clique e a resposta passa um instante, e quem tem pressa carrega outra vez. Saem dois `POST`, e o parque fica com duas atrações iguais. No jogo dos laboratórios, em que o código não se repete, o segundo volta recusado, e quem preenche lê que a cena não foi criada, quando foi.

A solução é um estado que diz se há um pedido a caminho, o `aEnviar`. Fica a `true` antes do pedido e volta a `false` quando ele acaba, corra bem ou mal:

```js
    // Tira a mensagem do envio anterior, e desliga o botão até a resposta chegar:
    // um segundo clique já não envia nada.
    setMensagem("");
    setAEnviar(true);
    try {
      const criada = await criarAtracao(atracao);
      setMensagem(`A atração ${criada.nome} foi criada.`);
      setCampos(CAMPOS_VAZIOS);
      // Avisa o App: o contador aumenta, e a lista volta a pedir a página.
      aoCriar();
      setAEnviar(false);
    } catch (erro) {
      // A mensagem é a da API, ou a da falha de rede, escrita no api.js.
      setMensagem(`A atração não foi criada: ${erro.message}`);
      // Também quando o envio falha: sem esta linha, o botão ficava desligado.
      setAEnviar(false);
    }
```

O botão usa-o duas vezes, para se desligar e para dizer o que se passa:

```jsx
      <button type="submit" disabled={aEnviar}>
        {aEnviar ? "A enviar..." : "Criar a atração"}
      </button>
```

| Quando | `aEnviar` | O botão | `mensagem` |
| --- | --- | --- | --- |
| antes do clique | `false` | "Criar a atração", ligado | `""` |
| o pedido está a caminho | `true` | "A enviar...", desligado | `""` |
| chegou o 201 | `false` | "Criar a atração", ligado | `A atração Tornado foi criada.` |
| chegou uma recusa, ou a API está parada | `false` | "Criar a atração", ligado | `A atração não foi criada:` e a razão |

O erro típico é pôr o `setAEnviar(false)` só no fim do `try`. Quando o envio falha, o programa salta para o `catch`, o `aEnviar` fica a `true`, e o botão nunca mais se liga.

### A validação no browser ajuda, a do servidor decide

Sem verificação no browser, um formulário enviado em branco vai à API e volta com `O nome é obrigatório. A categoria é obrigatória. Uma volta tem de ter pelo menos 1 lugar. O preço tem de ser de pelo menos 1 cêntimo`. A API recusou, e bem. Mas quem preenche espera pela resposta, recebe as falhas todas numa frase e não vê a que campo pertence cada uma. E a fila em branco passou sem ninguém dar por isso, porque o `Number("")` dá 0.

A solução é verificar os campos no browser, antes de enviar. Uma função recebe os campos e devolve uma mensagem por campo errado, como no 11.º ano. No painel, é a `validarAtracao`:

```js
function validarAtracao(campos) {
  const erros = {};
  if (campos.nome.trim() === "") {
    erros.nome = "Escreve o nome da atração.";
  }
  if (!CATEGORIAS.includes(campos.categoria)) {
    erros.categoria = "Escolhe a categoria.";
  }
  if (!inteiroDesde(campos.fila, 0)) {
    erros.fila = "A fila é um número inteiro, 0 ou mais.";
  }
  if (!inteiroDesde(campos.lugares, 1)) {
    erros.lugares = "Os lugares são um número inteiro, 1 ou mais.";
  }
  if (!inteiroDesde(campos.precoCentimos, 1)) {
    erros.precoCentimos = "O preço é um número inteiro de cêntimos, 1 ou mais.";
  }
  return erros;
}
```

A `inteiroDesde`, no mesmo ficheiro, recusa o texto vazio antes do `Number`, como a `paraInteiro` do tema 04:

```js
function inteiroDesde(texto, minimo) {
  // O Number("") dá 0: sem esta verificação, um campo vazio passava por 0.
  if (texto.trim() === "") {
    return false;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) && numero >= minimo;
}
```

Estes são os casos à volta dos limites, no campo da fila, que aceita o 0, e no dos lugares, que começa no 1:

| O que se escreve | `Number(texto)` | Na fila, desde 0 | Nos lugares, desde 1 |
| --- | ---: | --- | --- |
| nada | 0 | recusa | recusa |
| `0` | 0 | aceita | recusa |
| `1` | 1 | aceita | aceita |
| `2.5` | 2.5 | recusa | recusa |
| `-1` | -1 | recusa | recusa |

Nas duas primeiras linhas, o `Number` dá o mesmo, e só uma é uma fila vazia de verdade: é por isso que o texto vazio se recusa antes. No início da `aoSubmeter`, o formulário guarda as mensagens e, se houver alguma, para antes do pedido:

```js
    evento.preventDefault();
    const errosDosCampos = validarAtracao(campos);
    setErros(errosDosCampos);
    if (Object.keys(errosDosCampos).length > 0) {
      setMensagem("A atração não foi criada. Corrige os campos assinalados.");
      return;
    }
```

O `Object.keys` dá a lista dos campos com mensagem, e uma lista vazia quer dizer que está tudo certo. O `setErros` corre sempre, também com o objeto vazio, para tirar as mensagens do envio anterior. Cada mensagem aparece dentro do rótulo do seu campo, a vermelho, mas é o texto que diz o que está mal, também a quem não distingue a cor.

A verificação no browser não substitui a do servidor. Quem quiser passa por cima dela: um `fetch` na consola, ou outro programa, envia o que quiser, sem formulário. Um `fetch` escrito na consola do painel, para `http://localhost:3000/api/atracoes`, com uma atração da categoria `Molhada`, chega à API, que a recusa com `A categoria tem de ser Radical, Calma ou Terror`. E há regras que o browser nem pode verificar, porque precisam da base de dados. No jogo dos laboratórios, cada cena tem um código que não se repete, e só a API sabe se um código já existe.

| Regra | No browser | Na API |
| --- | --- | --- |
| O nome não fica vazio | ajuda: mostra a mensagem no campo, sem pedido | decide: o schema recusa com 400 |
| A categoria é uma das três | ajuda: o menu só tem as três | decide: o schema recusa outra, também pedida na consola |
| O preço é um inteiro, 1 ou mais | ajuda: recusa `2.5` antes de enviar | decide: a leitura dos campos recusa o `2.5`, e o schema o 0, os dois com 400 |
| O código de uma cena do jogo é novo | não pode: não vê a base | decide: o service recusa com 409 |

As regras são as mesmas dos dois lados, porque vêm do mesmo contrato. Se o contrato mudar, mudam as duas.

## Exemplo guiado: o painel do parque

O problema: queres ver as filas do teu parque numa página, com as atrações quatro de cada vez, e construir atrações novas sem usar a consola. O exemplo parte do [parque-api-com-pesquisa](../exemplos/acesso-a-dados/parque-api-com-pesquisa/README.md) e acaba no [parque-api-com-painel](../exemplos/acesso-a-dados/parque-api-com-painel/README.md), com o código das três partes do guia.

### Passo 1: o painel, ao lado da API

O painel é um projeto à parte, numa pasta `painel` dentro da pasta da API. Num terminal na pasta da API, cria-se com o Vite, na versão 9.4.0, com o modelo de React e sem perguntas, e instalam-se os pacotes:

```bash
npm create vite@9.4.0 painel -- --no-interactive --template react
cd painel
npm install
```

Do que o Vite cria, saem o `src/App.css`, a pasta `src/assets`, o `public/icons.svg` e o `README.md`, que são da página de boas-vindas. No `index.html`, a língua passa a `pt` e o título a "Painel do parque". O `src/index.css` dá ao painel o ar de uma feira, e copia-se pronto do exemplo.

A decisão deste passo é onde fica o painel. Dentro da pasta da API, os dois ficam no mesmo projeto e no mesmo repositório do Git. Mas cada um tem o seu `package.json`, os seus pacotes e o seu servidor. O `npm run dev` da pasta da API liga a API, e o da pasta `painel` liga o Vite.

### Passo 2: o código, ficheiro a ficheiro

O código é o das secções do guia, cada parte no seu ficheiro. A tabela diz onde está cada uma, e os ficheiros completos estão na pasta do exemplo:

| Ficheiro | O que entra | Onde está |
| --- | --- | --- |
| `src/server.js`, da API | o middleware do CORS | [O browser recusa pedidos de outra origem](#o-browser-recusa-pedidos-de-outra-origem) |
| `painel/src/api.js` | a `pedir` e a `listarAtracoes` | [O cliente da API junta os pedidos num só ficheiro](#o-cliente-da-api-junta-os-pedidos-num-só-ficheiro) |
| `painel/src/api.js` | a `criarAtracao` | [O formulário envia os dados com um POST](#o-formulário-envia-os-dados-com-um-post) |
| `painel/src/componentes/ListaDeAtracoes.jsx` | o efeito e os `if` dos quatro estados | [Uma lista tem quatro estados](#uma-lista-tem-quatro-estados) |
| `painel/src/componentes/ListaDeAtracoes.jsx` | o número da página e os botões | [A página da lista muda com os botões](#a-página-da-lista-muda-com-os-botões) |
| `painel/src/componentes/FormularioDeAtracao.jsx` | os cinco campos e a `aoMudar` | [Cada campo guarda no estado o que se escreve](#cada-campo-guarda-no-estado-o-que-se-escreve) |
| `painel/src/componentes/FormularioDeAtracao.jsx` | a `validarAtracao` | [A validação no browser ajuda, a do servidor decide](#a-validação-no-browser-ajuda-a-do-servidor-decide) |
| `painel/src/componentes/FormularioDeAtracao.jsx` | o envio e o botão | [O botão espera pela resposta](#o-botão-espera-pela-resposta) |

Nenhum outro ficheiro do painel usa o `fetch`. No formulário, a `aoSubmeter` junta as partes por esta ordem: o `preventDefault()`, a `validarAtracao`, que para tudo se houver mensagens, a atração construída com o `Number` e o envio.

Falta o `src/App.jsx`, que junta os dois componentes à volta do contador:

```jsx
  return (
    <main>
      <h1>O meu parque</h1>
      <h2>As filas agora</h2>
      <ListaDeAtracoes atracoesCriadas={atracoesCriadas} />
      <h2>Nova atração</h2>
      <FormularioDeAtracao aoCriar={() => setAtracoesCriadas(atracoesCriadas + 1)} />
    </main>
  );
```

### Passo 3: verificar

Com o seed corrido, a API ligada num terminal e o painel ligado noutro, faz cada ação no browser, pela ordem, e confere o que aparece. Antes de cada uma, prevê o resultado com o contrato:

| Ação | O que deve aparecer |
| --- | --- |
| Abrir `http://localhost:5173` | a página 1 de 2: Carrossel, Roda gigante, Comboio panorâmico e Montanha-russa Vertigem |
| "Seguinte" | a página 2: Torre de queda, Barco pirata, Casa assombrada e Mina abandonada, com o "Seguinte" desligado |
| "Criar a atração", com tudo em branco | uma mensagem em cada campo, `A atração não foi criada. Corrige os campos assinalados.` por baixo do botão, e nenhum pedido no separador "Rede" |
| Tornado, Radical, fila 0, 16 lugares, preço `2.5` | só a mensagem do preço |
| O mesmo, com o preço 350 | `A atração Tornado foi criada.`, e o Tornado na página 2, a seguir ao Barco pirata |
| Parar a API e carregar em "Anterior" | `Não foi possível falar com a API. Confirma que está ligada.` |

O Tornado aparece a seguir ao Barco pirata porque a lista vem por categoria e, dentro dela, pela ordem do `_id`, que cresce com cada atração inserida. Na página 2, a Casa assombrada passa a ser a última, e a Mina abandonada sai para a página 3.

## Erros frequentes

### O corpo do pedido tem de ser um objeto JSON

O formulário mostra esta mensagem da API em todos os envios, mesmo com os campos certos. Falta o cabeçalho `Content-Type: application/json` no `fetch` do `POST`, no objeto `headers` das opções.

### O corpo do pedido não é JSON válido

Esta mensagem da API aparece quando o `body` do `fetch` é o objeto, e não o texto: `body: atracao`, em vez de `body: JSON.stringify(atracao)`. O `fetch` transforma o objeto no texto `[object Object]`, que não é JSON, e o `express.json()` recusa-o com o 400. O `JSON.stringify` faz a conversão certa.

### Unexpected token '<', "<!doctype "... is not valid JSON

A lista mostra esta mensagem em vez das atrações. O `fetch` foi feito sem o endereço da API, como `fetch("/api/atracoes")`. Um caminho sem endereço vai à origem da própria página, que é o Vite, e o Vite responde com o `index.html` do painel. O `resposta.json()` falha no `<` do início do HTML. O endereço da API vai à frente do caminho, na `ENDERECO_DA_API`.

### O separador Rede enche-se de pedidos

No separador "Rede" aparecem, sem parar, pedidos a `/api/atracoes?pagina=1`, e o painel pisca, quase sempre em `A carregar as atrações...`. O `useEffect` ficou sem a lista de dependências, a lista entre parênteses retos no fim. Sem ela, o efeito corre depois de cada desenho do componente. Cada pedido muda o estado, o estado faz o componente desenhar-se outra vez, e o efeito volta a pedir. A lista leva os valores de que o efeito depende, como o `numeroDaPagina`.

## Palavras novas deste guia

- Origem: o protocolo, o nome do computador e a porta de uma página, como `http://localhost:5173`.
- CORS: a licença que o servidor dá, num cabeçalho da resposta, para uma página de outra origem ler as respostas.
- Pedido de verificação: o pedido `OPTIONS` que o browser faz antes de um `POST` com JSON, ou de um `PATCH` ou `DELETE`, para saber se a API o aceita.
- Cliente da API: o ficheiro com uma função por pedido do contrato, o único que faz pedidos à API.

## O que vem a seguir

O tema seguinte é Consultas compostas e preparação para reporting, em que a API responde a perguntas que juntam vários critérios.

## Para saber mais

- [CORS, na MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS): os cabeçalhos do CORS e o pedido de verificação, com exemplos de pedidos e respostas, em inglês.
- [Sincronizar com efeitos, na documentação do React](https://react.dev/learn/synchronizing-with-effects): quando se usa um efeito, a lista de dependências e porque é que o efeito corre duas vezes em desenvolvimento, em inglês.
- [O proxy do servidor, na documentação do Vite](https://vite.dev/config/server-options.html#server-proxy): como o Vite reencaminha os pedidos para a API enquanto se desenvolve, em inglês.

![Rodapé](../imagens/rodape.png)
