![Cabeçalho](../../imagens/cabecalho.png)

# Laboratório: Integração React e formulários

## O que vais construir

Vais fazer o passo 8 de Fechado na escola: o editor das cenas, uma página em React que usa a API do jogo. O editor mostra a lista das cenas página a página e tem um formulário para criar uma cena, verificado no browser e na API.

![O editor das cenas no browser, numa folha de caderno quadriculado sobre uma mesa escura: o título, a primeira página da lista das cenas, com os botões Anterior e Seguinte, e o formulário Nova cena, com os campos, a ajuda por baixo de "Código da cena" e o botão Criar a cena.](../../imagens/editor-das-cenas-resultado.png)

```text
fechado-na-escola/
├── src/
│   ├── server.js                      ganha o CORS
│   └── (o resto)                      não muda
├── editor/                            novo: o editor das cenas, criado com o Vite
│   ├── index.html                     a língua e o título do editor
│   └── src/
│       ├── api.js                     novo: o cliente da API
│       ├── App.jsx                    a página do editor
│       ├── index.css                  o aspeto do editor, que vem pronto
│       └── componentes/
│           ├── ListaDeCenas.jsx       novo: a lista, página a página
│           └── FormularioDeCena.jsx   novo: o formulário de uma cena nova
└── (o resto)                          não muda
```

1. [Fase 1: O browser recusa pedidos de outra origem](#fase-1-o-browser-recusa-pedidos-de-outra-origem)
2. [Fase 2: O cliente da API junta os pedidos num só ficheiro](#fase-2-o-cliente-da-api-junta-os-pedidos-num-só-ficheiro)
3. [Fase 3: Uma lista tem quatro estados](#fase-3-uma-lista-tem-quatro-estados)
4. [Fase 4: A página da lista muda com os botões](#fase-4-a-página-da-lista-muda-com-os-botões)
5. [Fase 5: O formulário envia os dados com um POST](#fase-5-o-formulário-envia-os-dados-com-um-post)
6. [Fase 6: A validação no browser ajuda, a do servidor decide](#fase-6-a-validação-no-browser-ajuda-a-do-servidor-decide)
7. [Fase 7: Um commit guarda uma fotografia do projeto](#fase-7-um-commit-guarda-uma-fotografia-do-projeto)

## O que precisas

- O projeto do passo 7, com o seu commit. Se não o tiveres, copia a pasta `fechado-na-escola-passo-07` dos exemplos de Sistemas de Informação ([no GitHub](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/exemplos/aplicacoes-em-browser/fechado-na-escola-passo-07/README.md)) para a tua pasta de trabalho, sem o `README.md`. Segue nela o "Como correr" até ao `.env`, mas não ligues o jogo. Depois guarda-a no Git: `git init`, `git config user.name "O teu nome"`, `git config user.email "o teu email da escola"`, `git add .` e `git commit -m "Passo 7"`.
- O Node.js 22.12 ou mais recente, que o `node --version` confirma.
- Internet, para descarregar o Vite e o React e para o jogo chegar ao Atlas.
- O browser, com as ferramentas de programador nos separadores "Consola" e "Rede".

## Preparar o projeto

1. Abre a pasta do jogo no Visual Studio Code e, no terminal, confirma que o passo 7 está guardado:

   ```bash
   git status
   git log --oneline
   ```

   O que deves ver: `nothing to commit, working tree clean` (nada para guardar), e o commit do passo 7 no topo da lista. Se o `git status` mostrar ficheiros, faz o commit do passo 7 antes de continuares.

2. Reconstrói a base de teste com o seed: as respostas deste laboratório contam com as onze cenas da história.

   ```bash
   npm run seed
   ```

   O que deves ver: a ligação à `fechado-na-escola-teste` e `Inseridas 11 cenas`. Se o seed escrever `O seed falhou`, vê [O seed ou o jogo não chegam à base de dados](#o-seed-ou-o-jogo-não-chegam-à-base-de-dados).

3. Arranca o jogo nesse terminal, onde fica ligado até ao fim:

   ```bash
   npm run dev
   ```

   O que deves ver: `Fechado na escola em http://localhost:3000`. É o primeiro terminal, onde aparecem os pedidos que chegam ao jogo.

4. Abre um segundo terminal, que vai ficar com o editor. O editor é um projeto à parte, numa pasta `editor` dentro da do jogo, e cria-se com o Vite, como no 11.º ano. No segundo terminal, corre:

   ```bash
   npm create vite@9.4.0 editor -- --no-interactive --template react
   ```

   Se o npm perguntar `Ok to proceed? (y)`, escreve `y` e carrega em Enter. O que deves ver: `Scaffolding project in` com o caminho da pasta `editor`, e `Done. Now run:`, com três comandos. A pasta `editor` aparece no explorador do Visual Studio Code.

5. Entra na pasta do editor e instala os pacotes dele, que ficam num `node_modules` só dele:

   ```bash
   cd editor
   npm install
   ```

   O que deves ver: uma linha com o número de pacotes instalados (`added`) e `found 0 vulnerabilities`.

6. O Vite cria uma página de boas-vindas, que o editor não usa. Apaga o ficheiro `editor/src/App.css`, a pasta `editor/src/assets`, o ficheiro `editor/public/icons.svg` e o `editor/README.md`.

7. Em `editor/index.html`, troca a língua da página e o título do separador. A linha `<html lang="en">` passa a `<html lang="pt">`, e a linha `<title>editor</title>` passa a esta:

   ```html
       <title>Editor de Fechado na escola</title>
   ```

8. O aspeto do editor é o das páginas do jogo, e vem pronto num ficheiro de estilos, que não precisas de escrever. Abre no GitHub o [index.css do exemplo do passo 8](../../exemplos/acesso-a-dados/fechado-na-escola-passo-08/editor/src/index.css) e carrega no botão "Raw", por cima do código, que mostra só o texto. Copia-o todo e, em `editor/src/index.css`, substitui o conteúdo todo pelo que copiaste. Guarda.

9. Em `editor/src/App.jsx`, substitui o conteúdo todo por esta primeira versão do editor, só com o título:

   ```jsx
   // src/App.jsx: a página do editor das cenas de Fechado na escola.

   /**
    * O editor das cenas. Por agora, só tem o título.
    * @returns {JSX.Element} a página do editor
    */
   export default function App() {
     return (
       <main>
         <h1>Editor de Fechado na escola</h1>
       </main>
     );
   }
   ```

10. Liga o editor no segundo terminal, que já está na pasta `editor`:

    ```bash
    npm run dev
    ```

    O que deves ver: `VITE v8`, com o resto da versão, `ready` e, por baixo, `Local:   http://localhost:5173/`. Se aparecer outra porta, como a 5174, segue [O Vite escreveu outra porta](#o-vite-escreveu-outra-porta).

11. Abre `http://localhost:5173` no browser. O que deves ver: o título "Editor de Fechado na escola", numa folha de caderno quadriculado sobre uma mesa escura, e o mesmo texto no separador. Se a página mostrar erros, confirma os passos 6 a 9. Se o título aparecer grande e ao centro, sem a folha de caderno, o `index.css` ainda é o do Vite: substitui-o todo, como no passo 8, e guarda.

Se continuas o laboratório numa aula seguinte, abre a pasta do jogo e dois terminais. Liga o jogo com `npm run dev` no primeiro, e o editor com `cd editor` e `npm run dev` no segundo, sem o seed. Depois, retoma na fase em que paraste.

## Fase 1: O browser recusa pedidos de outra origem

Pedes a lista à API na consola da página do editor, e o browser não te deixa ler a resposta. Depois, a API dá licença à origem do editor, com o CORS. Rever: [O browser recusa pedidos de outra origem](../07-integracao-react-e-formularios.md#o-browser-recusa-pedidos-de-outra-origem).

1. Na página do editor, abre as ferramentas de programador, no separador "Consola". Escreve este pedido e carrega em Enter:

   ```js
   await fetch("http://localhost:3000/api/cenas");
   ```

   O que deves ver, a vermelho, entre outras linhas:

   ```text
   Access to fetch at 'http://localhost:3000/api/cenas' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
   Uncaught TypeError: Failed to fetch
   ```

   No primeiro terminal aparece `GET /api/cenas`: o pedido chegou, e o jogo respondeu. Quem não deixou o editor ler a resposta foi o browser, porque a origem do editor, `http://localhost:5173`, não é a da API, `http://localhost:3000`.

2. A licença dá-a o jogo, num middleware que corre antes das rotas da API. Em `src/server.js`, a seguir ao middleware de registo, o que escreve cada pedido no terminal, acrescenta:

   ```js
   // A origem do editor das cenas: o endereço que o Vite lhe dá. Uma origem é o
   // protocolo, o nome do computador e a porta, e http://127.0.0.1:5173 já é outra.
   const ORIGEM_DO_EDITOR = "http://localhost:5173";

   // Middleware do CORS, só para os pedidos à API: diz ao browser que a página do
   // editor, que vem de outra origem, pode ler as respostas. Não protege a API:
   // um programa que não seja um browser ignora estes cabeçalhos.
   app.use("/api", (req, res, next) => {
     res.set("Access-Control-Allow-Origin", ORIGEM_DO_EDITOR);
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

   Guarda. No primeiro terminal, o jogo reinicia sozinho e escreve outra vez `Fechado na escola em http://localhost:3000`. Com um erro em vez disso, vê [O jogo reinicia e para](#o-jogo-reinicia-e-para-com-failed-running-srcserverjs).

3. Na consola, faz outra vez o pedido, agora a ler a resposta em JSON:

   ```js
   await (await fetch("http://localhost:3000/api/cenas")).json();
   ```

   O que deves ver: um objeto que começa por `{pagina: 1, limite: 5, total: 11, totalPaginas: 3, cenas: Array(5)}`. É a primeira página da lista do passo 6, agora lida pelo editor.

4. Abre o separador "Rede" e repete o pedido do passo 3. Clica na linha `cenas` e, nos cabeçalhos da resposta, procura o `Access-Control-Allow-Origin`. O que deves ver: `http://localhost:5173`, a origem que escreveste no `server.js`.

   Quem lê este cabeçalho é o browser. Um script do Node faz o mesmo pedido e recebe as cenas, com ou sem o CORS no jogo. Por isso, o CORS não protege a API. O que entra na base decidem-no a lista fechada dos campos e as regras do schema e do service. Qualquer programa pode fazer pedidos a esta API, porque o jogo não verifica quem pede.

### Paragem 1

O browser já deixa o editor ler as respostas da API, porque o jogo diz, em cada resposta, que confia na origem do editor.

## Fase 2: O cliente da API junta os pedidos num só ficheiro

Crias o cliente da API, o único ficheiro do editor que faz pedidos, e uma lista que o usa para mostrar a primeira página. Rever: [O cliente da API junta os pedidos num só ficheiro](../07-integracao-react-e-formularios.md#o-cliente-da-api-junta-os-pedidos-num-só-ficheiro).

1. Cria `editor/src/api.js` com este conteúdo:

   ```js
   // src/api.js: o cliente da API do jogo, o único ficheiro do editor que faz pedidos.
   // Os componentes chamam estas funções e recebem os dados, ou um erro com a
   // mensagem para mostrar. Não sabem o endereço da API nem os códigos de estado.

   // O endereço da API, escrito num só sítio. Não é um segredo: o separador "Rede"
   // do browser mostra-o. A cadeia de ligação ao Atlas nunca entra no editor.
   const ENDERECO_DA_API = "http://localhost:3000";

   /**
    * Faz um pedido à API e devolve o corpo da resposta.
    * @param {string} caminho o caminho do pedido, como "/api/cenas?pagina=2"
    * @param {object} [opcoes] as opções do fetch: o método, os cabeçalhos e o corpo; sem elas, é um GET
    * @returns {Promise<object>} o corpo da resposta, já como objeto
    * @throws {Error} quando a API não responde, ou responde com um erro; a mensagem é para quem usa o editor
    */
   async function pedir(caminho, opcoes) {
     let resposta;
     try {
       resposta = await fetch(ENDERECO_DA_API + caminho, opcoes);
     } catch {
       // O fetch só falha quando não chega resposta nenhuma: o jogo está parado,
       // a rede caiu ou o browser bloqueou a resposta. O catch não tem parênteses
       // porque o erro não se usa: a mensagem do browser, "Failed to fetch", não
       // diria nada a quem edita, e por isso lança-se outra.
       throw new Error("Não foi possível falar com o jogo. Confirma que está ligado.");
     }
     const corpo = await resposta.json();
     // Um 400 ou um 409 também são respostas, e com eles o fetch não falha.
     // O resposta.ok só é true nos códigos 2xx, e o contrato põe a razão de um
     // erro em corpo.erro.
     if (!resposta.ok) {
       throw new Error(corpo.erro);
     }
     return corpo;
   }

   /**
    * Pede uma página da lista das cenas.
    * @param {number} numero o número da página, de 1 para cima
    * @returns {Promise<object>} a página, na forma do contrato: { pagina, limite, total, totalPaginas, cenas }
    * @throws {Error} quando a API não responde, ou recusa o pedido
    */
   export async function listarCenas(numero) {
     const pagina = await pedir(`/api/cenas?pagina=${numero}`);
     return pagina;
   }
   ```

   A `listarCenas` é a que os componentes vão usar. A `pedir`, sem `export`, faz o `fetch` e devolve o corpo, ou lança um erro com uma mensagem pronta a mostrar. Se a API mudar para a porta 3001, muda só a `ENDERECO_DA_API`, neste ficheiro: os componentes não sabem onde está a API.

2. No explorador, na pasta `editor/src`, cria a pasta `componentes`. Dentro dela, cria `ListaDeCenas.jsx` com este conteúdo:

   ```jsx
   // src/componentes/ListaDeCenas.jsx: a lista das cenas da história, pedida à API
   // uma página de cada vez.
   import { useEffect, useState } from "react";
   import { listarCenas } from "../api.js";

   /**
    * Mostra a primeira página da lista das cenas.
    * @returns {JSX.Element} a lista das cenas, ou uma mensagem enquanto ela não chega
    */
   export default function ListaDeCenas() {
     const [pagina, setPagina] = useState(null);

     // Pedir a página à API é falar com o exterior, e por isso faz-se num efeito.
     // Com a lista de dependências vazia, [], corre uma vez, quando o componente aparece.
     useEffect(() => {
       async function carregar() {
         const resposta = await listarCenas(1);
         setPagina(resposta);
       }
       carregar();
     }, []);

     // Até a resposta chegar, ainda não há página para mostrar.
     if (pagina === null) {
       return <p>A carregar as cenas...</p>;
     }
     return (
       <ul>
         {pagina.cenas.map((cena) => (
           <li key={cena.codigo}>
             {cena.titulo} ({cena.codigo}){cena.final && ", final"}
           </li>
         ))}
       </ul>
     );
   }
   ```

3. Em `editor/src/App.jsx`, substitui o conteúdo todo por este, que põe a lista por baixo do título:

   ```jsx
   // src/App.jsx: a página do editor das cenas de Fechado na escola.
   import ListaDeCenas from "./componentes/ListaDeCenas.jsx";

   /**
    * O editor das cenas. Por agora, tem a lista das cenas.
    * @returns {JSX.Element} a página do editor
    */
   export default function App() {
     return (
       <main>
         <h1>Editor de Fechado na escola</h1>
         <h2>As cenas</h2>
         <ListaDeCenas />
       </main>
     );
   }
   ```

4. Guarda os três ficheiros. O que deves ver no browser, que o Vite atualiza sozinho: "As cenas" e, por baixo, as cinco cenas da primeira página, da `Atrás do balcão (carregador)` à `A porta principal (porta-principal)`. Se a página não mudar, recarrega-a.

5. No separador "Rede", recarrega a página e procura os pedidos `cenas?pagina=1`. O que deves ver: dois pedidos iguais, com o código 200 ou 304, e as mesmas duas linhas `GET /api/cenas?pagina=1` no primeiro terminal. O 304 quer dizer que o browser já tinha esta resposta guardada, e que o jogo lhe disse que não mudou. Em desenvolvimento, o React corre o efeito duas vezes quando o componente aparece, para apanhar os efeitos mal escritos.

### Paragem 2

O editor mostra a primeira página da lista, e o único ficheiro que fala com a API é o `api.js`.

## Fase 3: Uma lista tem quatro estados

Vês o que a lista faz com o jogo parado. Depois, dás-lhe os quatro estados de uma lista que vem de uma API: a carregar, erro, vazia e com cenas. Rever: [Uma lista tem quatro estados](../07-integracao-react-e-formularios.md#uma-lista-tem-quatro-estados).

1. Provoca uma falha de rede de propósito: no primeiro terminal, Ctrl+C para o jogo. Depois, recarrega a página do editor.

   O que deves ver: `A carregar as cenas...`, que não sai do ecrã. Na consola, a vermelho, duas linhas `Uncaught (in promise) Error: Não foi possível falar com o jogo. Confirma que está ligado.`, uma por pedido, além das que acabam em `net::ERR_CONNECTION_REFUSED`. A `pedir` lançou o erro, mas ninguém o apanhou, e a lista não sabe mostrar um erro.

2. Em `editor/src/componentes/ListaDeCenas.jsx`, substitui a função `ListaDeCenas` inteira, do comentário de documentação até ao fim do ficheiro, por esta:

   ```jsx
   /**
    * Mostra a primeira página da lista das cenas, ou o estado do pedido.
    * @returns {JSX.Element} a lista, ou a mensagem do estado em que está
    */
   export default function ListaDeCenas() {
     // O estado do pedido: "a-carregar", "erro" ou "pronta". É um só de cada vez,
     // e por isso uma só variável, e não três verdadeiros ou falsos.
     const [estado, setEstado] = useState("a-carregar");
     const [pagina, setPagina] = useState(null);
     const [mensagem, setMensagem] = useState("");

     // Pedir a página à API é falar com o exterior, e por isso faz-se num efeito.
     // Com a lista de dependências vazia, [], corre uma vez, quando o componente aparece.
     useEffect(() => {
       async function carregar() {
         setEstado("a-carregar");
         try {
           const resposta = await listarCenas(1);
           setPagina(resposta);
           setEstado("pronta");
         } catch (erro) {
           setMensagem(erro.message);
           setEstado("erro");
         }
       }
       carregar();
     }, []);

     if (estado === "a-carregar") {
       return <p>A carregar as cenas...</p>;
     }
     if (estado === "erro") {
       return <p className="erro">{mensagem}</p>;
     }
     // Uma página sem cenas não é um erro: a API respondeu 200, com a lista vazia.
     if (pagina.cenas.length === 0) {
       return <p>Não há cenas nesta página.</p>;
     }
     return (
       <ul>
         {pagina.cenas.map((cena) => (
           <li key={cena.codigo}>
             {cena.titulo} ({cena.codigo}){cena.final && ", final"}
           </li>
         ))}
       </ul>
     );
   }
   ```

   O `catch` guarda a mensagem do erro e põe o estado em `"erro"`. Os `if` do fim escolhem o que se mostra em cada estado, de cima para baixo.

3. Guarda e, com o jogo ainda parado, recarrega a página do editor. O que deves ver: `Não foi possível falar com o jogo. Confirma que está ligado.`, a vermelho, e na consola, por cada pedido, uma linha a vermelho que acaba em `net::ERR_CONNECTION_REFUSED`, sem o `Uncaught`. É a falha de rede tratada: quem usa o editor sabe o que se passa e o que fazer.

4. No primeiro terminal, liga o jogo outra vez com `npm run dev`, e recarrega o editor. O que deves ver: as cinco cenas da primeira página.

5. Falta ver a lista vazia. No efeito, troca `listarCenas(1)` por `listarCenas(4)`, guarda e recarrega a página do editor. O Vite atualiza o componente quando guardas, mas não volta a correr o efeito, e por isso recarregas. O que deves ver: `Não há cenas nesta página.`. A API respondeu 200, com a lista vazia, porque o jogo só tem três páginas: é um estado normal, e não um erro. É o quarto estado da lista, e a variável `estado` só tem três valores. A lista vazia é a `"pronta"` com zero cenas: distingue-a o `if (pagina.cenas.length === 0)`, e não a variável `estado`.

   Repõe `listarCenas(1)`, guarda e recarrega. O que deves ver: outra vez as cinco cenas.

### Paragem 3

A lista mostra os quatro estados: a mensagem enquanto espera, o erro quando o jogo está parado, a lista vazia e a lista com as cenas.

## Fase 4: A página da lista muda com os botões

O número da página passa a ser estado do componente, e os botões "Anterior" e "Seguinte" mudam-no. O efeito volta a pedir a página sempre que o número muda. Rever: [A página da lista muda com os botões](../07-integracao-react-e-formularios.md#a-página-da-lista-muda-com-os-botões).

1. Em `editor/src/componentes/ListaDeCenas.jsx`, substitui o comentário de documentação da função e a linha `export default function ListaDeCenas() {` por estas linhas, que acrescentam o número da página, a começar em 1:

   ```jsx
   /**
    * Mostra uma página da lista das cenas, com os botões para mudar de página.
    * Volta a pedir a página quando o número dela muda.
    * @returns {JSX.Element} a lista com os botões, ou a mensagem do estado em que está
    */
   export default function ListaDeCenas() {
     const [numeroDaPagina, setNumeroDaPagina] = useState(1);
   ```

2. Substitui o efeito, do comentário por cima dele até à linha `}, []);`, por este, que pede a página do `numeroDaPagina` e tem o `numeroDaPagina` na lista de dependências:

   ```jsx
     // Pedir a página à API é falar com o exterior, e por isso faz-se num efeito.
     // Corre quando o componente aparece, e outra vez sempre que muda um dos
     // valores da lista no fim.
     useEffect(() => {
       async function carregar() {
         setEstado("a-carregar");
         try {
           const resposta = await listarCenas(numeroDaPagina);
           setPagina(resposta);
           setEstado("pronta");
         } catch (erro) {
           setMensagem(erro.message);
           setEstado("erro");
         }
       }
       carregar();
     }, [numeroDaPagina]);
   ```

3. Substitui o último `return`, o da lista, do `return (` até ao `);`, por este, que acrescenta por baixo da lista o número da página e os dois botões. A chaveta do fim do ficheiro fica:

   ```jsx
     return (
       <div>
         <ul>
           {pagina.cenas.map((cena) => (
             <li key={cena.codigo}>
               {cena.titulo} ({cena.codigo}){cena.final && ", final"}
             </li>
           ))}
         </ul>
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
       </div>
     );
   ```

4. Guarda e recarrega a página do editor. O que deves ver: as cinco cenas, `Página 1 de 3` e os dois botões, com o "Anterior" desligado.

5. Antes de carregares em "Seguinte", prevê que cenas vêm na página 2, com a ordem do passo 6. Carrega em "Seguinte".

   O que deves ver: `A sala 12 (sala-12)`, `A secretaria (secretaria)`, `O alarme (fim-alarme), final`, `Fechado no ginásio (fim-ginasio), final` e `A ronda das 23h (fim-ronda), final`, com `Página 2 de 3`. No separador "Rede", um pedido novo, `cenas?pagina=2`, com o código 200 ou 304.

6. Carrega outra vez em "Seguinte". O que deves ver: só `Cá fora! (fim-telhado), final`, `Página 3 de 3`, e o "Seguinte" desligado. Volta à página 1 com o "Anterior".

7. Vê agora para que serve a lista de dependências do efeito. Troca `}, [numeroDaPagina]);` por `}, []);`, guarda e recarrega a página do editor. Carrega em "Seguinte". O que deves ver: o "Anterior" liga-se, mas ficam as mesmas cinco cenas, com `Página 1 de 3`, e o separador "Rede" não tem nenhum pedido novo. O número mudou para 2, mas o efeito não voltou a correr.

   Repõe `}, [numeroDaPagina]);`, guarda e recarrega. O "Seguinte" volta a mostrar a página 2.

### Paragem 4

A lista muda de página com os dois botões, e os botões desligam-se quando a página não existe.

O ficheiro `editor/src/componentes/ListaDeCenas.jsx` completo, como deve estar agora:

```jsx
// src/componentes/ListaDeCenas.jsx: a lista das cenas da história, pedida à API
// uma página de cada vez.
import { useEffect, useState } from "react";
import { listarCenas } from "../api.js";

/**
 * Mostra uma página da lista das cenas, com os botões para mudar de página.
 * Volta a pedir a página quando o número dela muda.
 * @returns {JSX.Element} a lista com os botões, ou a mensagem do estado em que está
 */
export default function ListaDeCenas() {
  const [numeroDaPagina, setNumeroDaPagina] = useState(1);
  // O estado do pedido: "a-carregar", "erro" ou "pronta". É um só de cada vez,
  // e por isso uma só variável, e não três verdadeiros ou falsos.
  const [estado, setEstado] = useState("a-carregar");
  const [pagina, setPagina] = useState(null);
  const [mensagem, setMensagem] = useState("");

  // Pedir a página à API é falar com o exterior, e por isso faz-se num efeito.
  // Corre quando o componente aparece, e outra vez sempre que muda um dos
  // valores da lista no fim.
  useEffect(() => {
    async function carregar() {
      setEstado("a-carregar");
      try {
        const resposta = await listarCenas(numeroDaPagina);
        setPagina(resposta);
        setEstado("pronta");
      } catch (erro) {
        setMensagem(erro.message);
        setEstado("erro");
      }
    }
    carregar();
  }, [numeroDaPagina]);

  if (estado === "a-carregar") {
    return <p>A carregar as cenas...</p>;
  }
  if (estado === "erro") {
    return <p className="erro">{mensagem}</p>;
  }
  // Uma página sem cenas não é um erro: a API respondeu 200, com a lista vazia.
  if (pagina.cenas.length === 0) {
    return <p>Não há cenas nesta página.</p>;
  }
  return (
    <div>
      <ul>
        {pagina.cenas.map((cena) => (
          <li key={cena.codigo}>
            {cena.titulo} ({cena.codigo}){cena.final && ", final"}
          </li>
        ))}
      </ul>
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
    </div>
  );
}
```

O efeito é a única parte que fala com a API, e corre outra vez quando o `numeroDaPagina` muda. Os botões só mudam o `numeroDaPagina`, e os `if` do fim desenham o que o efeito deixou no estado.

## Fase 5: O formulário envia os dados com um POST

O editor ganha o formulário de uma cena nova, com os campos do formulário do passo 5, e envia a cena à API com um `POST`. Depois de criada a cena, a lista volta a pedir a página, para a mostrar. Rever: [Cada campo guarda no estado o que se escreve](../07-integracao-react-e-formularios.md#cada-campo-guarda-no-estado-o-que-se-escreve), [O formulário envia os dados com um POST](../07-integracao-react-e-formularios.md#o-formulário-envia-os-dados-com-um-post) e [Antes de um POST, o browser pergunta](../07-integracao-react-e-formularios.md#antes-de-um-post-o-browser-pergunta).

1. O cliente da API ganha o pedido que cria uma cena. Em `editor/src/api.js`, no fim do ficheiro, acrescenta:

   ```js
   /**
    * Cria uma cena nova.
    * @param {object} cena os campos da cena, na forma do contrato: codigo, titulo, texto, final e escolhas
    * @returns {Promise<object>} a cena criada, como a API a guardou
    * @throws {Error} quando a API não responde, ou recusa a cena, com a mensagem dela
    */
   export async function criarCena(cena) {
     const criada = await pedir("/api/cenas", {
       method: "POST",
       // Sem este cabeçalho, o express.json() não lê o corpo, e a API responde
       // que o corpo do pedido tem de ser um objeto JSON.
       headers: { "Content-Type": "application/json" },
       // O fetch envia texto: o JSON.stringify transforma o objeto em JSON.
       body: JSON.stringify(cena),
     });
     return criada;
   }
   ```

2. Na pasta `editor/src/componentes`, cria `FormularioDeCena.jsx` com esta primeira versão. Tem os campos e guarda o que se escreve, mas, quando se envia, mostra a cena só na consola:

   ```jsx
   // src/componentes/FormularioDeCena.jsx: o formulário de uma cena nova, com os campos
   // da página "Nova cena" do passo 5.
   import { useState } from "react";

   // Os campos começam vazios, e voltam a ficar vazios depois de criada uma cena.
   const CAMPOS_VAZIOS = { codigo: "", titulo: "", texto: "", escolhaTexto: "", escolhaDestino: "" };

   /**
    * Mostra o formulário de uma cena nova. Por agora, quando se envia, mostra na
    * consola a cena que vai para a API.
    * @returns {JSX.Element} o formulário
    */
   export default function FormularioDeCena() {
     const [campos, setCampos] = useState(CAMPOS_VAZIOS);

     /**
      * Guarda no estado o que se escreveu num campo, pelo name do campo.
      * @param {Event} evento o evento do campo que mudou
      */
     function aoMudar(evento) {
       // Um objeto novo, com todos os campos e o que mudou: o React só volta a
       // desenhar quando o estado é um objeto novo, e não o mesmo alterado.
       setCampos({ ...campos, [evento.target.name]: evento.target.value });
     }

     /**
      * Constrói a cena com os campos do formulário.
      * @param {Event} evento o envio do formulário
      */
     async function aoSubmeter(evento) {
       // Sem esta linha, o browser enviava o formulário ele próprio e recarregava a página.
       evento.preventDefault();
       // A cena constrói-se campo a campo, na forma do contrato, sem os espaços do
       // início e do fim. Como no passo 5, o formulário cria sempre uma cena que
       // não é final, com uma escolha.
       const cena = {
         codigo: campos.codigo.trim(),
         titulo: campos.titulo.trim(),
         texto: campos.texto.trim(),
         final: false,
         escolhas: [{ texto: campos.escolhaTexto.trim(), destino: campos.escolhaDestino.trim() }],
       };
       // A cena vai para a consola, para veres o que o formulário envia.
       console.log(cena);
     }

     // Cada campo tem o seu rótulo, ligado a ele pelo htmlFor, que é o for do HTML.
     return (
       <form onSubmit={aoSubmeter}>
         <p>
           <label htmlFor="codigo">
             Código da cena
             <span className="ajuda">Curto e sem espaços, como sala-13. Fica no endereço da cena.</span>
           </label>
           <input id="codigo" name="codigo" maxLength={30} value={campos.codigo} onChange={aoMudar} />
         </p>
         <p>
           <label htmlFor="titulo">Título</label>
           <input id="titulo" name="titulo" maxLength={60} value={campos.titulo} onChange={aoMudar} />
         </p>
         <p>
           <label htmlFor="texto">Texto da cena</label>
           <textarea id="texto" name="texto" rows={5} maxLength={600} value={campos.texto} onChange={aoMudar} />
         </p>
         <fieldset>
           <legend>A primeira escolha</legend>
           <p>
             <label htmlFor="escolhaTexto">O que o jogador pode fazer</label>
             <input id="escolhaTexto" name="escolhaTexto" maxLength={80} value={campos.escolhaTexto} onChange={aoMudar} />
           </p>
           <p>
             <label htmlFor="escolhaDestino">Leva à cena com o código</label>
             <input
               id="escolhaDestino"
               name="escolhaDestino"
               maxLength={30}
               value={campos.escolhaDestino}
               onChange={aoMudar}
             />
           </p>
         </fieldset>
         <button type="submit">Criar a cena</button>
       </form>
     );
   }
   ```

   Os rótulos são os da página "Nova cena" do jogo, com a ajuda por baixo de "Código da cena", que a classe `ajuda` do `index.css` escreve mais pequena. No destino escreve-se o código da cena, e não se escolhe de um menu como no passo 5, porque a lista da API vem às páginas.

3. Em `editor/src/App.jsx`, substitui o conteúdo todo por este, que junta o formulário e o contador das cenas criadas:

   ```jsx
   // src/App.jsx: a página do editor das cenas de Fechado na escola.
   // Junta a lista das cenas e o formulário de uma cena nova.
   import { useState } from "react";
   import ListaDeCenas from "./componentes/ListaDeCenas.jsx";
   import FormularioDeCena from "./componentes/FormularioDeCena.jsx";

   /**
    * O editor: a lista das cenas, página a página, e o formulário de uma cena nova.
    * @returns {JSX.Element} a página do editor
    */
   export default function App() {
     // Quantas cenas o formulário já criou. Quando muda, a lista volta a pedir a
     // página à API, e a cena nova aparece.
     const [cenasCriadas, setCenasCriadas] = useState(0);

     return (
       <main>
         <h1>Editor de Fechado na escola</h1>
         <h2>As cenas</h2>
         <ListaDeCenas cenasCriadas={cenasCriadas} />
         <h2>Nova cena</h2>
         <FormularioDeCena aoCriar={() => setCenasCriadas(cenasCriadas + 1)} />
       </main>
     );
   }
   ```

4. A lista recebe o contador e volta a pedir a página quando ele muda. Em `editor/src/componentes/ListaDeCenas.jsx`, substitui o comentário de documentação da função e a linha `export default function ListaDeCenas() {` por estas linhas:

   ```jsx
   /**
    * Mostra uma página da lista das cenas, com os botões para mudar de página.
    * Volta a pedir a página quando o número dela muda e quando o formulário cria uma cena.
    * @param {object} props as propriedades do componente
    * @param {number} props.cenasCriadas quantas cenas o formulário já criou; quando muda, a lista volta a pedir a página
    * @returns {JSX.Element} a lista com os botões, ou a mensagem do estado em que está
    */
   export default function ListaDeCenas({ cenasCriadas }) {
   ```

   No mesmo ficheiro, troca a lista de dependências do efeito, `}, [numeroDaPagina]);`, por `}, [numeroDaPagina, cenasCriadas]);`.

5. Guarda os quatro ficheiros e recarrega a página do editor. Preenche o formulário com uma cena nova, o arquivo da escola, que leva à secretaria:

   | Campo | O que escreves |
   | --- | --- |
   | Código da cena | `arquivo` |
   | Título | `O arquivo` |
   | Texto da cena | `Caixas de testes antigos até ao teto. Uma janela pequena deixa entrar a luz da rua.` |
   | O que o jogador pode fazer | `Voltar à secretaria` |
   | Leva à cena com o código | `secretaria` |

   Carrega em "Criar a cena". O que deves ver na consola: o objeto da cena, com o `codigo`, o `titulo`, o `texto`, o `final` a `false` e a lista `escolhas`, com uma escolha. É exatamente o que o formulário vai enviar à API. A página não recarrega, por causa do `preventDefault()`, e os campos ficam preenchidos.

6. Agora, o envio a sério, em `editor/src/componentes/FormularioDeCena.jsx`. A seguir à linha `import { useState } from "react";`, acrescenta:

   ```jsx
   import { criarCena } from "../api.js";
   ```

   Substitui o comentário de documentação da função `FormularioDeCena` e as duas linhas a seguir, até à do `campos`, por estas. Recebem a `aoCriar` do `App` e acrescentam o estado da mensagem:

   ```jsx
   /**
    * Mostra o formulário de uma cena nova e envia a cena à API.
    * Depois de cada envio, mostra se a cena foi criada ou porque não foi.
    * @param {object} props as propriedades do componente
    * @param {function} props.aoCriar chamada sem argumentos depois de a API criar a cena
    * @returns {JSX.Element} o formulário
    */
   export default function FormularioDeCena({ aoCriar }) {
     const [campos, setCampos] = useState(CAMPOS_VAZIOS);
     const [mensagem, setMensagem] = useState("");
   ```

   Substitui a `aoSubmeter` inteira, com a documentação, por esta. Constrói a cena como antes e, em vez de a mostrar na consola, envia-a à API e mostra a resposta:

   ```jsx
     /**
      * Envia a cena à API e mostra a resposta.
      * @param {Event} evento o envio do formulário
      */
     async function aoSubmeter(evento) {
       // Sem esta linha, o browser enviava o formulário ele próprio e recarregava a página.
       evento.preventDefault();
       // A cena constrói-se campo a campo, na forma do contrato, sem os espaços do
       // início e do fim. Como no passo 5, o formulário cria sempre uma cena que
       // não é final, com uma escolha.
       const cena = {
         codigo: campos.codigo.trim(),
         titulo: campos.titulo.trim(),
         texto: campos.texto.trim(),
         final: false,
         escolhas: [{ texto: campos.escolhaTexto.trim(), destino: campos.escolhaDestino.trim() }],
       };
       try {
         const criada = await criarCena(cena);
         setMensagem(`A cena ${criada.codigo} foi criada.`);
         setCampos(CAMPOS_VAZIOS);
         // Avisa o App: o contador aumenta, e a lista volta a pedir a página.
         aoCriar();
       } catch (erro) {
         // A mensagem é a da API, como "Já existe uma cena com o código corredor",
         // ou a da falha de rede, escrita no api.js.
         setMensagem(`A cena não foi criada: ${erro.message}`);
       }
     }
   ```

   Por fim, a seguir à linha do botão, `<button type="submit">Criar a cena</button>`, acrescenta o parágrafo da mensagem:

   ```jsx
         {mensagem && <p>{mensagem}</p>}
   ```

7. Guarda. O Vite volta a criar o formulário de raiz, porque o componente ganhou um estado novo, e os campos ficam vazios. Preenche-os outra vez com a cena do arquivo e carrega em "Criar a cena".

   O que deves ver: `A cena arquivo foi criada.` por baixo do botão, os campos vazios, e `O arquivo (arquivo)` no topo da lista. No primeiro terminal, três linhas novas: `OPTIONS /api/cenas`, `POST /api/cenas` e `GET /api/cenas?pagina=1`. O `OPTIONS` é o pedido de verificação do browser, antes do `POST` com JSON, e o `GET` é a lista a voltar a pedir a página.

   Antes do `GET` não há nenhum `OPTIONS`. O browser só faz a pergunta antes de um `POST` com o corpo em JSON, de um `PATCH` ou de um `DELETE`, e um `GET` simples vai direto. Se enviares outra cena logo a seguir, o `OPTIONS` pode não aparecer, porque o browser guarda a resposta da pergunta durante uns segundos.

8. Provoca agora um envio errado: com os campos todos em branco, carrega em "Criar a cena". O que deves ver: `A cena não foi criada: A escolha 1 leva à cena , que não existe`. No separador "Rede", aparece uma linha `cenas` com o código 409: é o `POST`. A linha `cenas` com o 204, quando aparece, é a do `OPTIONS`. A API recusou, e bem, mas a mensagem fala só da escolha, quando faltam os campos todos, e quem preenche não sabe o que corrigir.

### Paragem 5

O formulário cria cenas na API, a lista mostra a cena nova, e um envio que a API recusa mostra a mensagem dela.

## Fase 6: A validação no browser ajuda, a do servidor decide

O formulário passa a verificar os campos antes de enviar, com uma mensagem em cada campo errado. Depois, vês que a API continua a decidir, também no que o browser não pode saber, e o botão passa a desligar-se enquanto o pedido não volta. Rever: [A validação no browser ajuda, a do servidor decide](../07-integracao-react-e-formularios.md#a-validação-no-browser-ajuda-a-do-servidor-decide) e [O botão espera pela resposta](../07-integracao-react-e-formularios.md#o-botão-espera-pela-resposta).

1. Em `editor/src/componentes/FormularioDeCena.jsx`, a seguir à constante `CAMPOS_VAZIOS`, acrescenta a função que verifica os campos:

   ```jsx
   /**
    * Verifica os campos do formulário antes de enviar: nenhum pode ficar vazio.
    * Os comprimentos máximos estão no maxLength de cada campo, e o browser não deixa
    * escrever mais. Estas verificações ajudam quem preenche; quem decide é a API.
    * @param {object} campos o texto de cada campo, tal como está no formulário
    * @returns {object} uma mensagem por campo errado, ou {} quando estão todos certos
    */
   function validarCena(campos) {
     const erros = {};
     // O trim tira os espaços do início e do fim: um campo só com espaços está vazio.
     if (campos.codigo.trim() === "") {
       erros.codigo = "Escreve o código da cena.";
     }
     if (campos.titulo.trim() === "") {
       erros.titulo = "Escreve o título da cena.";
     }
     if (campos.texto.trim() === "") {
       erros.texto = "Escreve o texto da cena.";
     }
     if (campos.escolhaTexto.trim() === "") {
       erros.escolhaTexto = "Escreve o texto da escolha.";
     }
     if (campos.escolhaDestino.trim() === "") {
       erros.escolhaDestino = "Escreve o código da cena para onde a escolha leva.";
     }
     return erros;
   }
   ```

   São as regras da página "Nova cena" do passo 5, agora no browser.

2. A seguir à linha `const [campos, setCampos] = useState(CAMPOS_VAZIOS);`, acrescenta o estado das mensagens de cada campo:

   ```jsx
     const [erros, setErros] = useState({});
   ```

3. Substitui o início da `aoSubmeter`, da documentação até à linha `evento.preventDefault();`, por este, que verifica os campos e para o envio se houver mensagens:

   ```jsx
     /**
      * Verifica os campos e, se estiverem certos, envia a cena à API.
      * @param {Event} evento o envio do formulário
      */
     async function aoSubmeter(evento) {
       // Sem esta linha, o browser enviava o formulário ele próprio e recarregava a página.
       evento.preventDefault();
       const errosDosCampos = validarCena(campos);
       setErros(errosDosCampos);
       if (Object.keys(errosDosCampos).length > 0) {
         setMensagem("A cena não foi criada. Corrige os campos assinalados.");
         return;
       }
   ```

4. Substitui o `return` do formulário e o comentário por cima dele, até ao fim do ficheiro, por estes, que põem a mensagem de cada campo dentro do seu rótulo:

   ```jsx
     // Cada campo tem o seu rótulo, e a mensagem do erro fica dentro dele, como
     // no formulário do passo 5, para o leitor de ecrã a ler com o campo.
     return (
       <form onSubmit={aoSubmeter}>
         <p>
           <label htmlFor="codigo">
             Código da cena
             <span className="ajuda">Curto e sem espaços, como sala-13. Fica no endereço da cena.</span>
             {erros.codigo && <strong>{erros.codigo}</strong>}
           </label>
           <input id="codigo" name="codigo" maxLength={30} value={campos.codigo} onChange={aoMudar} />
         </p>
         <p>
           <label htmlFor="titulo">Título {erros.titulo && <strong>{erros.titulo}</strong>}</label>
           <input id="titulo" name="titulo" maxLength={60} value={campos.titulo} onChange={aoMudar} />
         </p>
         <p>
           <label htmlFor="texto">Texto da cena {erros.texto && <strong>{erros.texto}</strong>}</label>
           <textarea id="texto" name="texto" rows={5} maxLength={600} value={campos.texto} onChange={aoMudar} />
         </p>
         <fieldset>
           <legend>A primeira escolha</legend>
           <p>
             <label htmlFor="escolhaTexto">
               O que o jogador pode fazer {erros.escolhaTexto && <strong>{erros.escolhaTexto}</strong>}
             </label>
             <input id="escolhaTexto" name="escolhaTexto" maxLength={80} value={campos.escolhaTexto} onChange={aoMudar} />
           </p>
           <p>
             <label htmlFor="escolhaDestino">
               Leva à cena com o código {erros.escolhaDestino && <strong>{erros.escolhaDestino}</strong>}
             </label>
             <input
               id="escolhaDestino"
               name="escolhaDestino"
               maxLength={30}
               value={campos.escolhaDestino}
               onChange={aoMudar}
             />
           </p>
         </fieldset>
         <button type="submit">Criar a cena</button>
         {mensagem && <p>{mensagem}</p>}
       </form>
     );
   }
   ```

5. Guarda e recarrega a página do editor. Com o separador "Rede" aberto e os campos em branco, carrega em "Criar a cena". O que deves ver: uma mensagem a vermelho em cada um dos cinco campos, como `Escreve o código da cena.`, e por baixo do botão `A cena não foi criada. Corrige os campos assinalados.`. No separador "Rede", nenhum pedido novo: o browser travou o envio.

6. Preenche os campos com a cena do arquivo da fase 5, mas com o título só com espaços, e envia. O que deves ver: só a mensagem do título, `Escreve o título da cena.`, e nenhum pedido. O `trim` tira os espaços, e o título fica vazio.

7. Agora, as regras que o browser não pode verificar. Escreve um título a sério, troca o código para `corredor`, e envia. A resposta: `A cena não foi criada: Já existe uma cena com o código corredor`. O browser não sabe que códigos existem: só a API, que vê a base, o sabe.

8. Troca o código para `cave` e o destino para `sotao`, e envia. Aparece `A cena não foi criada: A escolha 1 leva à cena sotao, que não existe`. Outra vez, só a API sabe que cenas existem.

9. Por último, passa por cima da verificação do browser, como faria quem enviasse o pedido sem o formulário. Na `aoSubmeter`, troca a linha `const errosDosCampos = validarCena(campos);` por `const errosDosCampos = {};` e guarda. Põe o destino `corredor`, um título só com espaços, e envia.

   Agora a mensagem é `A cena não foi criada: O título é obrigatório`, e no separador "Rede" a linha do `POST` tem o código 400. O browser já não verificou, e a mensagem é a do schema do jogo, que recusou o título vazio. Um pedido feito na consola, ou por outro programa, também não passa pelo formulário, e é a API que protege a base. A verificação do browser serve a quem preenche: diz logo o que corrigir e poupa um pedido. Repõe a linha `const errosDosCampos = validarCena(campos);`, guarda e envia outra vez. O que deves ver: `Escreve o título da cena.`, e nenhum pedido novo.

10. Falta uma última coisa que o browser pode fazer por quem preenche: não deixar enviar a mesma cena duas vezes. Com dois cliques muito seguidos em "Criar a cena", podem sair dois `POST`, e o segundo volta com um erro, quase sempre o 409 do código repetido. A mensagem dele substitui "A cena ... foi criada", e quem preenche lê que a cena não foi criada, quando foi. A seguir à linha `const [erros, setErros] = useState({});`, acrescenta o estado do envio:

    ```jsx
      // Se há um pedido a caminho. Enquanto é true, o botão fica desligado.
      const [aEnviar, setAEnviar] = useState(false);
    ```

    Na `aoSubmeter`, substitui o `try` e o `catch`, do `try {` até à chaveta que fecha o `catch`, por estes:

    ```jsx
        // Desliga o botão até a resposta chegar: um segundo clique já não envia nada.
        setAEnviar(true);
        try {
          const criada = await criarCena(cena);
          setMensagem(`A cena ${criada.codigo} foi criada.`);
          setCampos(CAMPOS_VAZIOS);
          // Avisa o App: o contador aumenta, e a lista volta a pedir a página.
          aoCriar();
          setAEnviar(false);
        } catch (erro) {
          // A mensagem é a da API, como "Já existe uma cena com o código corredor",
          // ou a da falha de rede, escrita no api.js.
          setMensagem(`A cena não foi criada: ${erro.message}`);
          // Também quando o envio falha: sem esta linha, o botão ficava desligado.
          setAEnviar(false);
        }
    ```

    E troca a linha `<button type="submit">Criar a cena</button>` por estas, que desligam o botão e dizem que está a enviar:

    ```jsx
          <button type="submit" disabled={aEnviar}>
            {aEnviar ? "A enviar..." : "Criar a cena"}
          </button>
    ```

    Guarda. O Vite volta a criar o formulário de raiz, por causa do estado novo, e os campos ficam vazios.

11. Para veres o botão desligado, o pedido tem de demorar. No separador "Rede", no menu que diz "Sem limitação" ("No throttling", com o browser em inglês), escolhe "3G". Preenche o formulário com a cena do arquivo da fase 5, mas com o código `cave`, e carrega duas vezes seguidas em "Criar a cena". O que deves ver: o botão passa a "A enviar..." e fica desligado até a resposta chegar, e depois aparece `A cena cave foi criada.`. Com a rede lenta, a lista também fica uns segundos em "A carregar as cenas...". No primeiro terminal, as linhas novas são o `OPTIONS /api/cenas`, um só `POST /api/cenas` e o `GET /api/cenas?pagina=1`, como no passo 7 da fase 5. Volta a pôr "Sem limitação".

### Paragem 6

O formulário mostra a mensagem de cada campo antes de enviar. Mostra também as recusas da API: o código repetido, o destino que não existe e o título vazio, quando o browser não verifica. Enquanto um pedido não volta, o botão fica desligado. O teu `FormularioDeCena.jsx` tem de ficar igual ao da pasta [fechado-na-escola-passo-08](../../exemplos/acesso-a-dados/fechado-na-escola-passo-08/editor/src/componentes/FormularioDeCena.jsx), nos exemplos.

## Fase 7: Um commit guarda uma fotografia do projeto

Confirmas que o commit leva o editor sem os pacotes nem a cadeia de ligação, e guardas o passo 8. Rever: [Um commit guarda uma fotografia do projeto](../03-arquitetura-e-setup-node.md#um-commit-guarda-uma-fotografia-do-projeto).

1. Abre um terceiro terminal, que fica na pasta do jogo. Os outros dois continuam com o jogo e o editor. Nele, corre `git status`. O que deves ver: em "Changes not staged for commit" (alterações por preparar), `modified: src/server.js`. Em "Untracked files" (ficheiros que o Git ainda não segue), a pasta `editor/`.

2. Confirma que a cadeia de ligação do Atlas não está em nenhum ficheiro que vai para o Git:

   ```bash
   git grep -n --untracked "mongodb.net"
   ```

   O que deves ver: nenhuma linha. Se aparecer um ficheiro, a cadeia está lá: tira-a antes do commit e chama o professor.

3. Prepara os ficheiros e vê o que o commit vai levar:

   ```bash
   git add .
   git status
   ```

   O que deves ver: em "Changes to be committed" (alterações para guardar), o `src/server.js` e treze ficheiros novos da pasta `editor`, como o `editor/src/api.js` e os dois componentes. Nenhum é do `node_modules`: o `.gitignore` que o Vite pôs na pasta do editor deixa-o de fora, como o da raiz deixa o do jogo. Quem copiar o teu projeto corre `npm install` na pasta `editor`, que instala os mesmos pacotes pelo `package-lock.json`, e depois `npm run dev`.

4. Faz o commit e vê o histórico:

   ```bash
   git commit -m "Passo 8: o editor das cenas, em React"
   git log --oneline
   ```

   O que deves ver: no topo do `git log`, o commit do passo 8, e por baixo os dos passos anteriores. Se o Git pedir o teu nome, segue [este problema](#please-tell-me-who-you-are-ou-your-name-and-email-address-were-configured-automatically).

5. Para os dois servidores: Ctrl+C no segundo terminal, o do editor, e no primeiro, o do jogo. O que deves ver: os dois terminais ficam outra vez à espera de comandos.

### Paragem 7

O passo 8 está guardado no Git, o jogo e o editor estão parados, e o teu projeto está igual à pasta [fechado-na-escola-passo-08](../../exemplos/acesso-a-dados/fechado-na-escola-passo-08/README.md), o ponto de partida do passo 9. Só o `package-lock.json` do editor pode ter versões mais novas dos pacotes. O passo 9 faz-se em Sistemas de Informação, e continua este projeto. Não há envio: o professor vê o passo 8 na sala, durante a aula. No teu editor, vê a falha de rede da fase 3 e os envios errados da fase 6. No terminal, vê o commit.

## Se alguma coisa falhar

1. Os terminais estão nas pastas certas? O primeiro, com o jogo, está na pasta do jogo, a do `package.json` com o script `seed`, como o terceiro, da fase 7. O segundo, com o editor, está na pasta `editor`. A pasta de um terminal vê-se como no [laboratório do passo 1](03-arquitetura-e-setup-node-laboratorio.md#se-alguma-coisa-falhar), e a consola e o separador "Rede" abrem-se como na [fase 3](03-arquitetura-e-setup-node-laboratorio.md#fase-3-a-api-responde-com-dados-e-não-com-páginas) dele.
2. O jogo e o editor estão a correr? O primeiro terminal tem de mostrar `Fechado na escola em http://localhost:3000`, e o segundo `Local:   http://localhost:5173/`.
3. A consola do browser mostra uma linha a vermelho? Uma linha com `409 (Conflict)`, ou com `400 (Bad Request)`, não é um erro do teu código: o browser regista assim todas as respostas de erro, e o editor tratou-a. As outras estão nos títulos abaixo.
4. O teu código é igual ao do texto? No fim, os teus ficheiros ficam como os da pasta [fechado-na-escola-passo-08](../../exemplos/acesso-a-dados/fechado-na-escola-passo-08/README.md), nos exemplos. A meio, compara com os blocos da última fase que fizeste.

### O seed ou o jogo não chegam à base de dados

O seed escreve `O seed falhou`, ou o jogo não arranca e escreve `Não foi possível ligar à base de dados`. Quase sempre, falta a internet, a cadeia de ligação do `.env` tem um erro, ou o Atlas não conhece o endereço IP da rede da sala. A mensagem que vem a seguir diz qual das três, e o [laboratório do passo 1](03-arquitetura-e-setup-node-laboratorio.md#se-alguma-coisa-falhar) diz como se resolve cada uma.

### O jogo reinicia e para, com "Failed running 'src/server.js'"

O `server.js` tem um erro, e o `--watch` não arranca o jogo enquanto não o corrigires. Mais acima, antes das linhas que começam por `at`, está o tipo do erro, como `SyntaxError`, e o que está mal. No middleware do CORS, o erro mais comum é uma chaveta ou um parêntese a menos no fim, no `});`. Se faltar o `});` inteiro, a mensagem engana: diz `Unexpected reserved word` e aponta para a linha do `await ligarBaseDeDados();`, quase no fim do ficheiro. Quando corrigires e guardares, o jogo volta a arrancar.

### O npm run dev do editor escreve "address already in use"

O segundo terminal escreve `Não foi possível ligar o servidor: listen EADDRINUSE: address already in use :::3000` e não volta aos comandos. O `npm run dev` correu na pasta do jogo, e não na do editor: tentou ligar outro jogo na porta 3000, que o primeiro já usa. Ctrl+C, depois `cd editor` e `npm run dev`.

### vite: command not found

O `npm run dev` do editor responde `sh: vite: command not found`. No Windows, a mensagem é outra, e diz que o `vite` não é reconhecido. Os pacotes do editor não estão instalados: falta o `npm install`, na pasta `editor`, do passo 5 de [Preparar o projeto](#preparar-o-projeto).

### O Vite escreveu outra porta

O Vite escreve `Local:   http://localhost:5174/`, ou outra porta que não a 5173, e o editor diz `Não foi possível falar com o jogo. Confirma que está ligado.`, com o jogo ligado. Outro programa já tem a 5173, muitas vezes outro Vite, de outro projeto. O jogo só dá licença à origem `http://localhost:5173`, e a consola escreve `The 'Access-Control-Allow-Origin' header has a value 'http://localhost:5173' that is not equal to the supplied origin`. Fecha o outro programa e liga o editor outra vez. Não mudes a origem no `server.js`.

### Found another Vite dev process for this project

O `npm run dev` do editor escreve esta mensagem, com um endereço, e para. O editor já está ligado noutro terminal: usa esse, ou para-o com Ctrl+C e liga-o outra vez. Não uses o `--bypass-lock` que o Vite sugere, porque o segundo editor ficava noutra porta, e o jogo não lhe dá licença.

### O editor diz que não consegue falar com o jogo, mas o jogo está ligado

Depois da fase 1, a lista mostra `Não foi possível falar com o jogo. Confirma que está ligado.`, o primeiro terminal mostra o jogo ligado, e a consola diz que o pedido foi bloqueado pelo CORS. Se o Vite está noutra porta, vê [O Vite escreveu outra porta](#o-vite-escreveu-outra-porta). Se não, o jogo não reiniciou com o middleware, ou o middleware ficou depois das rotas da API, e já não corre nos pedidos a que elas respondem. Confirma que o bloco está a seguir ao middleware de registo, e que o primeiro terminal voltou a escrever `Fechado na escola em http://localhost:3000`.

### Unexpected token '<', "<!doctype "... is not valid JSON

A lista mostra esta mensagem em vez das cenas. O `fetch` foi feito sem o endereço da API, e o pedido foi ao Vite, que respondeu com o `index.html` do editor. Confirma, no `api.js`, a linha da `ENDERECO_DA_API`, com `http://localhost:3000`, e o `fetch(ENDERECO_DA_API + caminho, opcoes)`.

### O primeiro terminal enche-se de pedidos

Sem parar, aparece `GET /api/cenas?pagina=1`, e o editor pisca, ou parece normal. O `useEffect` ficou sem a lista de dependências, entre parênteses retos no fim, e corre depois de cada desenho do componente, que o próprio pedido provoca. Repõe a lista, como no último bloco do efeito que fizeste, guarda e recarrega a página do editor.

### Os botões mudam, mas a lista fica na página 1

Depois do "Seguinte", a lista continua com as cenas da página 1 e com `Página 1 de 3`. O `numeroDaPagina` mudou, mas não está na lista de dependências do efeito, que por isso não voltou a correr. A lista tem de ter o `numeroDaPagina`, como no passo 2 da [fase 4](#fase-4-a-página-da-lista-muda-com-os-botões).

### O corpo do pedido tem de ser um objeto JSON

O formulário mostra esta mensagem da API em todos os envios. Falta, na `criarCena`, a linha dos `headers`, com o `"Content-Type": "application/json"`. Sem ele, o jogo não lê o corpo do pedido.

### O corpo do pedido não é JSON válido

Todos os envios dão esta mensagem da API. Na `criarCena`, o `body` tem a `cena` sem o `JSON.stringify`, e o `fetch` envia o texto `[object Object]`.

### A página recarrega e os campos ficam vazios

Depois de "Criar a cena", a página recarrega, os campos ficam vazios, e o endereço passa a ter `?codigo=` e os outros campos. Falta o `evento.preventDefault();` no início da `aoSubmeter`, e o browser enviou o formulário ele próprio. A cena pode ter ficado criada na mesma: se, depois de corrigires, a API disser que o código já existe, usa outro código.

### O botão fica em "A enviar..." depois de uma recusa

Depois de uma mensagem da API, como a do código repetido, o botão continua desligado, com "A enviar...". Falta o `setAEnviar(false)` no fim do `catch`, e o estado ficou a `true`. Acrescenta-o, como no passo 10 da [fase 6](#fase-6-a-validação-no-browser-ajuda-a-do-servidor-decide), guarda e recarrega a página do editor.

### Please tell me who you are, ou Your name and email address were configured automatically

Esta pasta ainda não tem o teu nome no Git. Acontece a quem copiou a pasta dos exemplos e não fez o `git config` de [O que precisas](#o-que-precisas). Corre `git config user.name "O teu nome"` e `git config user.email "o teu email da escola"`, e repete o commit, se o Git o recusou. Não uses o `--global` que o Git sugere: os computadores da escola são partilhados.

## Desafios

1. Apagar uma cena. Cada cena da lista ganha um botão "Apagar", que pede à API `DELETE /api/cenas/` seguido do código. Por cima da lista, o editor mostra se a cena foi apagada ou porque não foi. Experimenta com a cena do arquivo, com a `inicio` e com a `secretaria`, e confere com o contrato o que a API responde a cada uma. Pista: a resposta 204 não tem corpo, e a `pedir` lê sempre o corpo.
2. As cenas que levam a outra. Por cima da lista, um campo e um botão "Procurar" mostram só as cenas com uma escolha que leva à cena escrita, com o filtro `destino` do passo 6. Uma pesquisa sem resultados mostra uma mensagem própria, como `Nenhuma cena leva à cena sotao.`, e o campo vazio volta a mostrar todas. Pista: o destino é mais um valor de que o efeito depende, e uma pesquisa nova começa sempre na página 1.

## Antes de terminares

- [ ] A consola do editor já não mostra o erro do CORS, e o separador "Rede" mostra o `Access-Control-Allow-Origin` nas respostas da API.
- [ ] A lista mostra as cenas página a página, e os botões desligam-se na primeira e na última página.
- [ ] Com o jogo parado, a lista mostra `Não foi possível falar com o jogo. Confirma que está ligado.`.
- [ ] O formulário vazio mostra uma mensagem em cada campo, sem pedido, e o código repetido e o destino que não existe mostram a mensagem da API.
- [ ] Com a rede lenta, dois cliques seguidos em "Criar a cena" fazem um só `POST`.
- [ ] O commit do passo 8 está no topo do `git log --oneline`, sem nenhum ficheiro do `node_modules`, e o `git grep -n --untracked "mongodb.net"` não escreveu nada antes do commit.
- [ ] O jogo e o editor estão parados.
- [ ] Consegues explicar, por palavras tuas, o caminho de um envio do formulário: o que verifica o browser, que pedidos faz o browser à API e o que a API verifica.

![Rodapé](../../imagens/rodape.png)
