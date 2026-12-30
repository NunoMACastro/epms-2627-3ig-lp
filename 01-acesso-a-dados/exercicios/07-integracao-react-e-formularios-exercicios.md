![Cabeçalho](../../imagens/cabecalho.png)

# Ficha de exercícios: Integração React e formulários

Acabas a página do clube de videojogos da escola: a lista com os seus quatro estados, os botões das páginas e o formulário de um jogo novo. São obrigatórios os exercícios 1 a 13, pela ordem em que estão. Trabalhas numa cópia da pasta [clube-pagina-ficha-07](../../exemplos/acesso-a-dados/clube-pagina-ficha-07/README.md), dos exemplos, e as respostas escritas ficam num `respostas-07.md`, dentro dela. Para rever: o [guia do tema](../07-integracao-react-e-formularios.md) e o [laboratório](../laboratorios/07-integracao-react-e-formularios-laboratorio.md).

## O cenário

O clube de videojogos da escola, que conheces das fichas dos temas 05 e 06, quer uma página em React com os seus jogos. A página corre no Vite, em `http://localhost:5173`, e a `clube-api`, com os dez jogos da ficha 06, corre em `http://localhost:3006`. A API já tem o CORS, com a origem da página.

A lista mostra estas mensagens:

| Quando | A mensagem |
| --- | --- |
| a resposta ainda não chegou | `A carregar os jogos...` |
| não chegou resposta nenhuma | `Não foi possível falar com o clube. Tenta outra vez daqui a pouco.` |
| a API respondeu com um erro | a mensagem que vem no `erro` da resposta |
| a página não tem jogos | `Não há jogos para mostrar.` |

O contrato da API tem dois pedidos para os jogos.

**GET /api/jogos.** Lista os jogos, uma página de cada vez, primeiro os mais requisitados. Aceita os parâmetros `pagina`, 1 ou mais, e `disponivel`: com `true`, vêm só os jogos disponíveis, e com `false`, só os emprestados. Responde 200 com `{ pagina, limite, total, totalPaginas, jogos }`, três jogos por página, ou 400 quando um parâmetro não é válido.

**POST /api/jogos.** Cria um jogo, com estes quatro campos em JSON:

| Campo | Tipo | Regras |
| --- | --- | --- |
| `titulo` | texto | obrigatório; até 50 carateres, sem contar os espaços do início e do fim |
| `genero` | texto | obrigatório; `Construção`, `Corrida`, `Puzzle`, `Desporto` ou `Festa` |
| `jogadoresMax` | inteiro | obrigatório; de 1 a 16 |
| `disponivel` | booleano | obrigatório; `true` ou `false` |

Responde 201 com o jogo criado, 400 quando um campo não cumpre as regras e 409 quando o clube já tem um jogo com esse título.

O terminal da API ajuda a confirmar: escreve cada pedido que chega, como `GET /api/jogos?pagina=1 200`. Em desenvolvimento, o React corre cada efeito duas vezes quando a página abre, e por isso o primeiro pedido de cada lista aparece repetido.

## Ler e decidir

### Exercício 1: o que a página mostra

Para cada situação, escreve o estado do pedido na `ListaDeJogos`, `"a-carregar"`, `"erro"` ou `"pronta"`, e o que aparece no ecrã, com a mensagem exata quando há mensagem.

| N.º | O que acontece |
| ---: | --- |
| 1 | A página acabou de abrir, e a resposta ainda não chegou |
| 2 | A API respondeu 200 a `/api/jogos?pagina=1`, com três jogos |
| 3 | A API respondeu 200 a `/api/jogos?pagina=5`, com `"total": 10` e `"jogos": []` |
| 4 | A API está parada |
| 5 | A API respondeu 500, com `{"erro":"Erro interno do servidor"}` |

Rever: [Uma lista tem quatro estados](../07-integracao-react-e-formularios.md#uma-lista-tem-quatro-estados) e [O cliente da API junta os pedidos num só ficheiro](../07-integracao-react-e-formularios.md#o-cliente-da-api-junta-os-pedidos-num-só-ficheiro).

### Exercício 2: a origem de cada pedido

a) Para cada linha, diz se a página e o pedido têm a mesma origem, e se o browser deixa a página ler a resposta da `clube-api`. Justifica com a origem e com o cabeçalho que a API envia. Numa das linhas, a pergunta não se aplica: diz qual, e porquê.

| N.º | Quem faz o pedido | O pedido |
| ---: | --- | --- |
| 1 | a página em `http://localhost:5173` | `GET http://localhost:3006/api/jogos` |
| 2 | a página em `http://localhost:5174` | `GET http://localhost:3006/api/jogos` |
| 3 | uma página servida pela própria API, em `http://localhost:3006/` | `GET http://localhost:3006/api/jogos` |
| 4 | a página em `https://localhost:5173` | `GET http://localhost:3006/api/jogos` |
| 5 | um script do Node, corrido no terminal | `GET http://localhost:3006/api/jogos` |

b) No pedido 2, o pedido chega à API, e a API responde? O que mostra a lista?

c) As páginas em `http://localhost:5173` e em `http://localhost:5174` enviam as duas um jogo novo, com um `POST` e o jogo em JSON. Para cada uma, escreve que pedidos chegam à API, por ordem, e se o jogo fica criado.

Rever: [O browser recusa pedidos de outra origem](../07-integracao-react-e-formularios.md#o-browser-recusa-pedidos-de-outra-origem) e [Antes de um POST, o browser pergunta](../07-integracao-react-e-formularios.md#antes-de-um-post-o-browser-pergunta).

## A lista dos jogos

### Exercício 3: pedir uma página

Escreve no `src/api-clube.js` a função `listarJogos(numero)`, exportada, que pede a página `numero` da lista e a devolve.

A página deixa de estar em branco e mostra três caixas: Mario Kart 8, EA Sports FC 25 e Minecraft. O terminal da API mostra `GET /api/jogos?pagina=1 200`.

Rever: [O cliente da API junta os pedidos num só ficheiro](../07-integracao-react-e-formularios.md#o-cliente-da-api-junta-os-pedidos-num-só-ficheiro).

### Exercício 4: os quatro estados

A `ListaDeJogos` só sabe desenhar jogos. Faz com que mostre, em cada um dos outros três estados, a mensagem da tabela do cenário.

| O que fazes | O que aparece |
| --- | --- |
| Recarregas a página | `A carregar os jogos...`, durante meio segundo, e depois os três jogos |
| Paras a API e recarregas | `Não foi possível falar com o clube. Tenta outra vez daqui a pouco.` |
| Ligas a API com `npm run api:vazia` e recarregas | `Não há jogos para mostrar.` |
| Ligas a API com `npm run api`, trocas no efeito o `listarJogos(1)` por `listarJogos(5)` e recarregas | `Não há jogos para mostrar.` |
| Trocas por `listarJogos(0)` e recarregas | `O parâmetro pagina tem de ser um número inteiro, 1 ou maior` |

No fim, repõe o `listarJogos(1)`.

Rever: [Uma lista tem quatro estados](../07-integracao-react-e-formularios.md#uma-lista-tem-quatro-estados).

### Exercício 5: as outras páginas

Acrescenta à lista a linha `Página 1 de 4` e os botões "Anterior" e "Seguinte".

Com os botões, passas pelos dez jogos, cada um uma vez. Na página 1, o "Anterior" está desligado. Na página 4, só com o Among Us, está desligado o "Seguinte". Cada clique faz um só pedido, com o número da página certo.

Rever: [A página da lista muda com os botões](../07-integracao-react-e-formularios.md#a-página-da-lista-muda-com-os-botões).

## O formulário de um jogo novo

### Exercício 6: o campo do título

O `FormularioDeJogo` tem o género, o número de jogadores e a caixa de seleção. Acrescenta-lhe, em primeiro lugar, o campo do título, com o seu rótulo. Por baixo do campo, um contador diz quantos carateres ainda cabem, pela regra do contrato:

| O que escreves no título | O que diz o contador |
| --- | --- |
| nada | `Faltam 50 carateres` |
| `Monument Valley` | `Faltam 35 carateres` |
| `Monument Valley`, com dois espaços antes | `Faltam 35 carateres` |
| `Mario Kart 8` | `Faltam 38 carateres` |
| `Mario Kart 8`, com dois espaços depois | `Faltam 38 carateres` |

O contador muda enquanto escreves. Acima dos 50 carateres, fica negativo: é o exercício 12 que recusa esse título.

Rever: [Cada campo guarda no estado o que se escreve](../07-integracao-react-e-formularios.md#cada-campo-guarda-no-estado-o-que-se-escreve).

<details>
<summary>Pista</summary>

O contador calcula-se a partir do que o campo já guarda. Não precisa de um estado seu.

</details>

### Exercício 7: a função que cria um jogo

Escreve no `src/api-clube.js` a função `criarJogo(jogo)`, exportada, que envia um jogo novo à API e devolve o jogo criado.

Com a API ligada, `node experimentar-criar.js` experimenta-a sem a página, com dois jogos. A função devolve o primeiro, o Monument Valley, já com o `_id` que a API lhe deu. O segundo é o Minecraft, que o clube já tem, e a função lança um erro com a mensagem da API, `O clube já tem o jogo Minecraft`. Para repetires, para a API e liga-a outra vez, porque o Monument Valley ficou criado.

Rever: [O formulário envia os dados com um POST](../07-integracao-react-e-formularios.md#o-formulário-envia-os-dados-com-um-post).

### Exercício 8: enviar o formulário

Faz com que o botão "Criar o jogo" envie o que está no formulário, na forma do contrato, com a função do exercício 7. A resposta aparece por baixo do botão:

| Quando | A mensagem |
| --- | --- |
| a API criou o jogo | `O jogo Monument Valley foi criado.`, com o título que veio na resposta, e os campos voltam ao princípio |
| a API recusou o jogo | `O jogo não foi criado:` e a mensagem da API |
| não chegou resposta | `O jogo não foi criado:` e a mensagem do cenário |

Quando o jogo não é criado, os campos ficam como estavam. Para a API e liga-a outra vez, para o clube voltar aos dez jogos, e experimenta com estes quatro envios, por esta ordem. Antes do último, vai à página 4 da lista: o Unravel Two está lá, com a etiqueta "Emprestado", e o Monument Valley, sem ela.

| O que envias | O que aparece |
| --- | --- |
| Monument Valley, Puzzle, 1 jogador | `O jogo Monument Valley foi criado.` |
| Minecraft, Construção, 8 jogadores | `O jogo não foi criado: O clube já tem o jogo Minecraft` |
| Unravel Two, Puzzle, 2 jogadores, com a caixa desmarcada | `O jogo Unravel Two foi criado.` |
| Inside, Puzzle, 1 jogador, com a API parada | `O jogo não foi criado: Não foi possível falar com o clube. Tenta outra vez daqui a pouco.` |

O terminal da API mostra dois pedidos no primeiro envio: `OPTIONS /api/jogos 204` e `POST /api/jogos 201`. Nos envios que fizeres logo a seguir, pode aparecer só o `POST`.

Rever: [O formulário envia os dados com um POST](../07-integracao-react-e-formularios.md#o-formulário-envia-os-dados-com-um-post) e, para as mensagens, o bloco com o `try` e o `catch` de [O botão espera pela resposta](../07-integracao-react-e-formularios.md#o-botão-espera-pela-resposta).

### Exercício 9: dois cliques depressa

Quem carrega duas vezes depressa em "Criar o jogo" envia o mesmo jogo duas vezes. O primeiro é criado, e a página acaba a dizer que o clube já tem esse jogo. Faz com que o botão fique desligado e diga `A enviar...` enquanto o pedido não tem resposta.

Com dois cliques seguidos, o terminal da API mostra um só `POST`. O botão volta ao normal depois de cada envio, também quando a API recusa o jogo ou está parada.

Rever: [O botão espera pela resposta](../07-integracao-react-e-formularios.md#o-botão-espera-pela-resposta).

### Exercício 10: o jogo novo na lista

Até agora, a página da lista que está no ecrã não muda quando crias um jogo. Faz com que se atualize sozinha: sem recarregar, sem carregar nos botões da lista e sem sair da página em que está.

Para a API voltar aos dez jogos, para-a e liga-a outra vez. Vai à página 4 da lista e cria três jogos de Puzzle, para 1 jogador, um de cada vez:

| O jogo que crias | O que a página 4 mostra |
| --- | --- |
| Baba Is You | Among Us e Baba Is You, com `Página 4 de 4` |
| Cut the Rope | Among Us, Baba Is You e Cut the Rope, com `Página 4 de 4` e o "Seguinte" desligado |
| Portal | os mesmos três, com `Página 4 de 5` e o "Seguinte" ligado |

No terminal da API, cada jogo criado dá o `POST` e um só `GET /api/jogos?pagina=4`. Quando a API recusa um jogo, como o Minecraft, não aparece nenhum `GET`.

Rever: [O formulário envia os dados com um POST](../07-integracao-react-e-formularios.md#o-formulário-envia-os-dados-com-um-post).

## Corrigir, verificar e juntar tudo

### Exercício 11: encontra os erros

O clube tem outra página, a dos acessórios, em `http://localhost:5173/exercicio-11.html`. São sete acessórios, por ordem alfabética, três por página, dos Auscultadores ao Volante. O componente dela, o `src/exercicio-11/ListaDeAcessorios.jsx`, tem dois erros. A função `listarAcessorios`, no início do ficheiro, está certa. Corrige os dois erros. No fim, os botões passam pelos sete acessórios e não levam a mais nenhuma página. A correção tem de servir também para outro número de acessórios.

Um dos erros lê-se na mensagem que a página mostra ao abrir. Escreve sobre o outro. São três linhas, num comentário no fim do ficheiro. A primeira é a ação que o mostra, com o que devia aparecer e o que apareceu. A segunda é a causa, e a terceira, a linha que mudaste, antes e depois.

Rever: [A página da lista muda com os botões](../07-integracao-react-e-formularios.md#a-página-da-lista-muda-com-os-botões).

<details>
<summary>Pista</summary>

Segue o que a lista pede à API, desde que a página abre até ao último clique que consegues fazer.

</details>

### Exercício 12: verificar antes de enviar

Cria o ficheiro `src/validacao.js` e escreve nele a função `validarJogo(campos)`, exportada. Recebe os campos do formulário e devolve um objeto com uma mensagem para cada campo errado, guardada com o nome do campo. Quando estão todos certos, devolve `{}`. Verifica o título, o género e o número de jogadores com as regras do contrato. O `disponivel` não se verifica, porque a caixa de seleção dá sempre `true` ou `false`.

Com `node experimentar-validacao.js`, a função corre com dez formulários. Compara cada linha com o contrato: umas dão `{}`, e outras uma mensagem em cada campo errado.

Depois, usa a função no formulário. Quando há campos errados, as mensagens da tua função aparecem todas ao mesmo tempo, cada uma junto do seu campo, e o terminal da API não mostra nenhum pedido. A mensagem do envio anterior deixa de estar por baixo do botão. Quando corriges os campos e envias outra vez, as mensagens desaparecem.

Rever: [A validação no browser ajuda, a do servidor decide](../07-integracao-react-e-formularios.md#a-validação-no-browser-ajuda-a-do-servidor-decide).

<details>
<summary>Pista</summary>

A lista dos géneros está no `FormularioDeJogo.jsx`, e o Node, que corre o `experimentar-validacao.js`, não sabe ler um ficheiro `.jsx`.

</details>

### Exercício 13: o próximo jogo do clube

O clube quer saber que jogo há de comprar a seguir. Cria um componente novo, `src/componentes/Sugestoes.jsx`, que aparece no fim da página, com as sugestões já feitas e um campo para sugerir outro jogo. A API tem mais dois pedidos:

**GET /api/sugestoes.** Responde 200 com `{ sugestoes: [...] }`, das mais votadas para as menos votadas. Cada sugestão tem `_id`, `titulo` e `votos`.

**POST /api/sugestoes.** Recebe `{ titulo }`, com as regras do título de um jogo. Responde 201 com a sugestão criada, que começa com um voto, e 400 quando o título não cumpre as regras. Responde 409 quando o clube já tem o jogo ou alguém já o sugeriu.

O componente tem de cumprir tudo isto:

- A lista é numerada, e mostra o título e os votos de cada sugestão, como `Cuphead (votos: 1)`, pela ordem da API. Tem os quatro estados, com `A carregar as sugestões...`, a mensagem do erro e `Ainda não há sugestões. Faz a primeira.`
- O campo tem um botão "Sugerir" e o rótulo "Que jogo falta no clube?", que põe o cursor nele quando lá carregas. Está sempre no ecrã, também enquanto a lista carrega, com `npm run api:vazia` e com a API parada.
- Um título vazio, só com espaços ou com mais de 50 carateres não chega à API, e a página diz porquê.
- Uma sugestão aceite mostra `Sugeriste o jogo Cuphead.`, limpa o campo e aparece na lista sem ninguém recarregar a página, também quando a página abriu com a API parada e a ligaste depois.
- Uma sugestão recusada mostra a mensagem da API. Experimenta com `Tetris` e com `Hollow Knight`.
- Dois cliques seguidos enviam uma só sugestão.
- O `api-clube.js` continua a ser o único ficheiro com `fetch`, fora da pasta do exercício 11.

Rever: [Exemplo guiado: o painel do parque](../07-integracao-react-e-formularios.md#exemplo-guiado-o-painel-do-parque).

<details>
<summary>Pista</summary>

Um `return` a meio do componente deixa de fora tudo o que vem depois. No painel do parque, a lista e o formulário não sofrem com isso, porque são dois componentes.

</details>

## Desafios

### Desafio 1: só os disponíveis

Acrescenta à lista dos jogos uma caixa de seleção, "Só os disponíveis". Com ela marcada, a lista tem só os jogos que se podem levar para casa, que são sete, em três páginas. Sem ela, tem os dez. Quem está na página 3 e marca a caixa vai para a página 1. Para teres os dez jogos do princípio, para a API e liga-a outra vez.

<details>
<summary>Pista</summary>

Lê outra vez no contrato o que faz o `disponivel` com cada valor, e o que acontece sem ele.

</details>

### Desafio 2: as respostas fora de ordem

Muda a `ListaDeJogos` para mostrar `A carregar os jogos...` por cima da página anterior, sem esconder os jogos nem os botões. Os botões continuam a responder enquanto a página carrega. Liga a API com `npm run api:trocada`: a página 2 demora dois segundos a chegar, e as outras meio segundo. Na página 1, carrega em "Seguinte" duas vezes seguidas e espera três segundos. Que jogos mostra a lista, que número tem por baixo, e que página querias ver?

Corrige a lista, para mostrar sempre a última página que se pediu.

<details>
<summary>Pista</summary>

O efeito pode devolver uma função, e o React corre-a antes de voltar a correr o efeito. Uma variável `ignorar`, criada dentro do efeito, pode mudar nessa função.

</details>

## Critérios de conclusão

- Os exercícios 1 e 2 estão respondidos no `respostas-07.md`, e o 2 com o porquê de cada resposta.
- A lista mostra as quatro mensagens da tabela do cenário, cada uma no seu caso, e as quatro páginas.
- O formulário cria um jogo, mostra as recusas da API, envia uma só vez e não envia campos errados. O jogo criado aparece na lista.
- A página dos acessórios mostra os sete, em três páginas, sem levar a mais nenhuma, e o ficheiro acaba com as três linhas sobre um erro.
- As sugestões cumprem os sete pontos do exercício 13.
- Entregas a pasta, sem a `node_modules`.

![Rodapé](../../imagens/rodape.png)
