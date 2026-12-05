![Cabeçalho](../../imagens/cabecalho.png)

# Ficha de exercícios: Integração React e formulários

Treinas, com o clube de videojogos da escola, o que o guia fez com o painel da papelaria. São os estados da lista, o CORS, a verificação de um formulário, o cliente da API e os botões das páginas. Os exercícios 1 a 5 são obrigatórios, por esta ordem, e nenhum precisa do Atlas, de um servidor ou de pacotes. Trabalhas numa pasta `ficha-07` dentro de um projeto com `"type": "module"`, como na ficha 06, e não na pasta do jogo. Serve também uma pasta só com um `package.json` que diga `{ "type": "module" }`. As respostas dos exercícios 1, 2 e 5, e as dos desafios, vão para um `respostas-07.md`, com o número de cada alínea. Entregas a pasta com ele e com os ficheiros dos exercícios 3 e 4. Para rever: o [guia do tema](../07-integracao-react-e-formularios.md) e o [laboratório](../laboratorios/07-integracao-react-e-formularios-laboratorio.md).

## O cenário

O clube de videojogos da escola, que conheces das fichas dos temas 05 e 06, quer uma página em React com os jogos, "Jogos do clube". A página corre no Vite, em `http://localhost:5173`, e a `clube-api`, com os dez jogos da ficha 06, corre em `http://localhost:3000`. A lista chega em páginas de três jogos, primeiro os mais requisitados, e a resposta é `{ pagina, limite, total, totalPaginas, jogos }`, como na ficha 06. Além da `pagina`, a lista aceita o parâmetro `disponivel`: com `true`, vêm só os jogos disponíveis, e com `false`, só os emprestados.

A página está organizada como o painel da papelaria do guia. Tem um cliente da API, o `api-clube.js`, e um componente para a lista, a `ListaDeJogos`, com o estado do pedido em `"a-carregar"`, `"erro"` ou `"pronta"`. A lista mostra estas mensagens:

| Quando | A mensagem |
| --- | --- |
| a resposta ainda não chegou | `A carregar os jogos...` |
| não chegou resposta nenhuma | `Não foi possível falar com o clube. Tenta outra vez daqui a pouco.` |
| a API respondeu com um erro | a mensagem que vem no `erro` da resposta |
| a página não tem jogos | `Não há jogos para mostrar.` |

Para criar um jogo, a página tem um formulário com o título, o género e o número máximo de jogadores. Tem também uma caixa de seleção, para dizer se o jogo está disponível. O contrato da `clube-api` diz, sobre os campos de um jogo novo:

| Campo | Tipo | Regras |
| --- | --- | --- |
| `titulo` | texto | obrigatório; até 50 carateres, sem contar os espaços do início e do fim |
| `genero` | texto | obrigatório; `Construção`, `Corrida`, `Puzzle`, `Desporto` ou `Festa` |
| `jogadoresMax` | inteiro | obrigatório; de 1 a 16 |
| `disponivel` | booleano | obrigatório; `true` ou `false` |

A `clube-api` tem o mesmo middleware do CORS que a papelaria do guia, com a origem `http://localhost:5173`.

## Ler e decidir

### Exercício 1: o que a página mostra

Para cada situação, escreve o estado do pedido na `ListaDeJogos` e o que aparece no ecrã, com a mensagem exata quando há mensagem.

| N.º | O que acontece |
| ---: | --- |
| 1 | A página acabou de abrir, e a resposta ainda não chegou |
| 2 | A API respondeu 200 a `/api/jogos?pagina=1`, com três jogos |
| 3 | A API respondeu 200 a `/api/jogos?pagina=5`, com `"total": 10` e `"jogos": []` |
| 4 | A API está parada |
| 5 | A API respondeu 500, com `{"erro":"Erro interno do servidor"}` |

Rever: [Uma lista tem quatro estados](../07-integracao-react-e-formularios.md#uma-lista-tem-quatro-estados) e [O cliente da API junta os pedidos num só ficheiro](../07-integracao-react-e-formularios.md#o-cliente-da-api-junta-os-pedidos-num-só-ficheiro).

### Exercício 2: a origem de cada pedido

a) Para cada linha, diz se a página e o pedido têm a mesma origem, e se o browser deixa a página ler a resposta da `clube-api`. Justifica com a origem e com o cabeçalho que a API envia.

| N.º | Quem faz o pedido | O pedido |
| ---: | --- | --- |
| 1 | a página em `http://localhost:5173` | `http://localhost:3000/api/jogos` |
| 2 | a página em `http://localhost:5174` | `http://localhost:3000/api/jogos` |
| 3 | uma página servida pela própria API, em `http://localhost:3000/` | `http://localhost:3000/api/jogos` |
| 4 | a página em `https://localhost:5173` | `http://localhost:3000/api/jogos` |
| 5 | um script do Node, corrido no terminal | `http://localhost:3000/api/jogos` |

b) No pedido 2, o pedido chega à API, e a API responde? O que mostra a lista?

Rever: [O browser recusa pedidos de outra origem](../07-integracao-react-e-formularios.md#o-browser-recusa-pedidos-de-outra-origem).

## Escrever e corrigir código

Os exercícios 3 e 4 experimentam-se com o `node`, no terminal, dentro da pasta `ficha-07`, cada um com um ficheiro de experiência que corre o teu código com vários casos.

### Exercício 3: a verificação de um jogo novo

Cria o ficheiro `validacao.js` e escreve nele a função `validarJogo(campos)`, exportada. Recebe os campos do formulário e devolve um objeto com uma mensagem para cada campo errado, guardada com o nome do campo, como o `erros.nome` do guia. Quando estão todos certos, devolve `{}`. Verifica o título, o género e o número de jogadores com as regras do contrato. O `disponivel` não se verifica, porque a caixa de seleção dá sempre `true` ou `false`.

Ao lado dele, o `experimentar-validacao.js` corre a tua função com nove formulários. Cria-o com este conteúdo:

```js check
// experimentar-validacao.js: experimenta a função validarJogo, do exercício 3.
// Corre-se na pasta ficha-07, com: node experimentar-validacao.js
import { validarJogo } from "./validacao.js";

// Cada objeto é o que os campos do formulário guardam: texto, menos o disponivel,
// que vem de uma caixa de seleção e é sempre true ou false.
const formularios = [
  { titulo: "Celeste", genero: "Puzzle", jogadoresMax: "1", disponivel: true },
  { titulo: "", genero: "", jogadoresMax: "", disponivel: false },
  { titulo: "   ", genero: "Festa", jogadoresMax: "4", disponivel: true },
  { titulo: "Fall Guys", genero: "festa", jogadoresMax: "16", disponivel: true },
  { titulo: "Fall Guys", genero: "Festa", jogadoresMax: "17", disponivel: true },
  { titulo: "Pong", genero: "Desporto", jogadoresMax: "0", disponivel: false },
  { titulo: "Wii Sports", genero: "Desporto", jogadoresMax: "2.5", disponivel: true },
  { titulo: "  Um título com cinquenta carateres, contados à mão.  ", genero: "Construção", jogadoresMax: "4", disponivel: true },
  { titulo: "Um título com cinquenta e um carateres para a regra", genero: "Puzzle", jogadoresMax: "2", disponivel: true },
];

for (const campos of formularios) {
  console.log(JSON.stringify(campos), "dá", JSON.stringify(validarJogo(campos)));
}
```

Cada linha tem de dar o que o contrato pede para esse formulário: umas dão `{}`, e outras uma mensagem em cada campo errado.

Rever: [A validação no browser ajuda, a do servidor decide](../07-integracao-react-e-formularios.md#a-validação-no-browser-ajuda-a-do-servidor-decide).

<details>
<summary>Pista</summary>

O guia não mostra a `inteiroDesde`. A `paraInteiro` do tema 04 faz quase o mesmo.

</details>

### Exercício 4: o cliente da API do clube

Cria o ficheiro `api-clube.js`. Copia para ele a função `pedir` do guia, com a mensagem da tabela do cenário para quando não chega resposta, e escreve a função `listarJogos(numero, soDisponiveis)`, exportada. Pede a página `numero` da lista dos jogos. Com `soDisponiveis` a `true`, a lista tem só os jogos disponíveis; com `false`, tem todos os jogos. A função devolve a página, ou lança um erro com a mensagem que a lista deve mostrar, como na tabela do cenário.

O `experimentar-api.js` troca o `fetch` verdadeiro por um de faz-de-conta, e assim experimentas o teu cliente sem servidor. Cria-o com este conteúdo:

```js check
// experimentar-api.js: experimenta a função listarJogos, do exercício 4, sem servidor.
// Corre-se na pasta ficha-07, com: node experimentar-api.js
// O fetch verdadeiro é trocado por um de faz-de-conta, que escreve o endereço que
// recebe e devolve a resposta de cada caso, sem olhar para o endereço, ou falha como
// uma rede em baixo.
import { listarJogos } from "./api-clube.js";

const PAGINA = { pagina: 2, limite: 3, total: 10, totalPaginas: 4, jogos: [{ titulo: "Minecraft" }] };

// Cada caso diz como responde o fetch de faz-de-conta e com que argumentos se chama a listarJogos.
const casos = [
  { resposta: { status: 200, corpo: PAGINA }, numero: 2, soDisponiveis: false },
  { resposta: { status: 200, corpo: PAGINA }, numero: 1, soDisponiveis: true },
  { resposta: { status: 400, corpo: { erro: "O parâmetro pagina tem de ser um número inteiro, 1 ou maior" } }, numero: 0, soDisponiveis: false },
  { resposta: { status: 500, corpo: { erro: "Erro interno do servidor" } }, numero: 1, soDisponiveis: false },
  { resposta: "rede em baixo", numero: 1, soDisponiveis: false },
];

for (const caso of casos) {
  globalThis.fetch = async (endereco) => {
    console.log("  pediu", endereco);
    if (caso.resposta === "rede em baixo") {
      throw new TypeError("fetch failed");
    }
    const { status, corpo } = caso.resposta;
    return { status: status, ok: status >= 200 && status < 300, json: async () => corpo };
  };
  console.log(`listarJogos(${caso.numero}, ${caso.soDisponiveis}):`);
  try {
    const pagina = await listarJogos(caso.numero, caso.soDisponiveis);
    console.log("  devolveu", JSON.stringify(pagina));
  } catch (erro) {
    console.log("  lançou um erro:", erro.message);
  }
}
```

Confere, caso a caso, o endereço pedido, com a página e o filtro certos, e se a função devolveu a página ou lançou o erro com a mensagem certa.

Rever: [O cliente da API junta os pedidos num só ficheiro](../07-integracao-react-e-formularios.md#o-cliente-da-api-junta-os-pedidos-num-só-ficheiro).

<details>
<summary>Pista</summary>

Confere o endereço do primeiro caso com o que ele tem de pedir, pelo cenário.

</details>

### Exercício 5: encontra os erros

Há dois erros nesta primeira versão da lista do clube, ainda sem o formulário. O resto do código, e o do `api-clube.js`, está certo. Para cada erro, escreve no `respostas-07.md` o que acontece, com a ação que o mostra e o que aparece no ecrã, a causa e a correção.

```jsx
// src/componentes/ListaDeJogos.jsx: a lista dos jogos do clube, pedida à API uma página de cada vez.
import { useEffect, useState } from "react";
import { listarJogos } from "../api-clube.js";

/**
 * Mostra uma página da lista dos jogos, com os botões para mudar de página.
 * @returns {JSX.Element} a lista com os botões, ou a mensagem do estado em que está
 */
export default function ListaDeJogos() {
  const [numeroDaPagina, setNumeroDaPagina] = useState(0);
  const [estado, setEstado] = useState("a-carregar");
  const [pagina, setPagina] = useState(null);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    async function carregar() {
      setEstado("a-carregar");
      try {
        const resposta = await listarJogos(numeroDaPagina, false);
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
    return <p>A carregar os jogos...</p>;
  }
  if (estado === "erro") {
    return <p className="erro">{mensagem}</p>;
  }
  if (pagina.jogos.length === 0) {
    return <p>Não há jogos para mostrar.</p>;
  }
  return (
    <div>
      <ul>
        {pagina.jogos.map((jogo) => (
          <li key={jogo._id}>
            {jogo.titulo} ({jogo.genero})
          </li>
        ))}
      </ul>
      <p>
        Página {pagina.pagina} de {pagina.totalPaginas}
      </p>
      <button type="button" disabled={numeroDaPagina === 1} onClick={() => setNumeroDaPagina(numeroDaPagina - 1)}>
        Anterior
      </button>
      <button
        type="button"
        disabled={numeroDaPagina > pagina.totalPaginas}
        onClick={() => setNumeroDaPagina(numeroDaPagina + 1)}
      >
        Seguinte
      </button>
    </div>
  );
}
```

Rever: [A página da lista muda com os botões](../07-integracao-react-e-formularios.md#a-página-da-lista-muda-com-os-botões).

<details>
<summary>Pista</summary>

Segue o que a lista pede à API, desde que a página abre até ao último clique que consegues fazer.

</details>

## Desafios

### Desafio 1: o botão enquanto se envia

No formulário do jogo novo, quem carrega duas vezes depressa em "Criar o jogo" envia o mesmo jogo duas vezes, porque o segundo clique chega antes da resposta do primeiro. O primeiro é criado, e o segundo volta recusado, com o título repetido. Enquanto o pedido não tem resposta, o botão deve ficar desligado e dizer `A enviar...`, e depois voltar ao normal, tenha corrido bem ou mal. Escreve no `respostas-07.md` o que muda no componente do formulário.

### Desafio 2: as respostas fora de ordem

Imagina uma versão da lista que mostra `A carregar os jogos...` por cima da página anterior, sem esconder os botões. Na rede da escola, a página 2 demora dois segundos a chegar, e a página 3 meio segundo. Quem carrega em "Seguinte" duas vezes seguidas, a partir da página 1, pede as duas. Escreve que página mostra a lista no fim, e que número de página aparece por baixo. Depois, explica como resolve o problema uma variável `ignorar`, que a função de limpeza do efeito põe a `true`.

<details>
<summary>Pista</summary>

O efeito pode devolver uma função, e o React corre-a antes de voltar a correr o efeito.

</details>

### Desafio 3: só os disponíveis

A `ListaDeJogos` ganha uma caixa de seleção "Só os disponíveis", que usa o segundo argumento da `listarJogos` do exercício 4. Escreve no `respostas-07.md` o que muda no estado e no efeito, e que página deve aparecer quando alguém marca a caixa estando na página 3, e porquê.

## Critérios de conclusão

- Os exercícios 1, 2 e 5 estão respondidos no `respostas-07.md`, e os 2 e 5 com o porquê de cada resposta.
- O `experimentar-validacao.js` corre, e cada um dos nove formulários dá o que o contrato pede.
- O `experimentar-api.js` corre, cada caso pede o endereço certo, e cada um devolve a página ou lança o erro com a mensagem da tabela do cenário.
- No exercício 5, cada erro tem a ação que o mostra, a causa e a correção.

![Rodapé](../../imagens/rodape.png)
