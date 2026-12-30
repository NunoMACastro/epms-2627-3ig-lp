![Cabeçalho](../../imagens/cabecalho.png)

# Ficha de exercícios: API Express e contratos

Acabas o contrato da API do torneio de futsal da escola e escreves as camadas que o cumprem, um pedido de cada vez. São treze exercícios obrigatórios, para fazer por ordem, e dois desafios. Trabalhas numa cópia da pasta [torneio-api-ficha-04](../../exemplos/acesso-a-dados/torneio-api-ficha-04/README.md), dos exemplos, e as respostas escritas ficam num `respostas-04.md`, dentro dela. Para rever: o [guia do tema](../04-api-express-e-contratos.md) e o [laboratório](../laboratorios/04-api-express-e-contratos-laboratorio.md).

## O cenário

Na ficha do tema anterior preparaste o projeto da `torneio-api`, a API do torneio de futsal da escola. Esta ficha parte de uma versão já preparada, com as equipas e os jogos em memória, no `src/dados/torneio.dados.js`:

| Equipa | `id` | `cor` |
| --- | ---: | --- |
| 12.º IG | 1 | azul |
| 11.º IG | 2 | vermelho |
| 10.º DS | 3 | verde |
| 11.º PI | 4 | amarelo |

| Jogo | `jornada` | `casa` | `fora` | `golosCasa` | `golosFora` |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 1 | 2 | 3 | 1 |
| 2 | 1 | 3 | 4 | 2 | 2 |
| 3 | 2 | 1 | 3 | 0 | 1 |
| 4 | 2 | 2 | 4 | 4 | 0 |

No jogo 1, a equipa 1 jogou em casa contra a equipa 2 e ganhou por 3 a 1.

A pasta traz o `contrato-da-api.md`, por acabar, e um programa que faz os pedidos por ti: com a API ligada, `node pedidos.js 5` faz os do exercício 5 e mostra cada resposta. Também podes fazer cada pedido no browser, a partir de `http://localhost:3004`.

## O contrato

### Exercício 1: ler um contrato

Esta é uma parte do contrato da `torneio-api`.

**GET /api/jogos**

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `jornada` | pesquisa | inteiro | não | 1 ou mais; só aparecem os jogos dessa jornada |
| `golos` | pesquisa | inteiro | não | 0 ou mais; só aparecem os jogos com esse número de golos, ou mais, somando os das duas equipas |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | os parâmetros são válidos | lista de jogos, possivelmente vazia |
| 400 | um parâmetro vem vazio, não é um inteiro, ou é menor do que o mínimo | erro |

Escreve o código da resposta de cada pedido e, quando é 200, que jogos vêm.

| N.º | Pedido |
| ---: | --- |
| 1 | `/api/jogos` |
| 2 | `/api/jogos?jornada=2` |
| 3 | `/api/jogos?jornada=5` |
| 4 | `/api/jogos?jornada=0` |
| 5 | `/api/jogos?jornada=segunda` |
| 6 | `/api/jogos?golos=4` |
| 7 | `/api/jogos?golos=0` |
| 8 | `/api/jogos?golos=` |
| 9 | `/api/jogos?cor=azul` |

Para o pedido 9, explica a tua resposta numa frase.

Rever: [No contrato, cada pedido tem os parâmetros e as respostas](../04-api-express-e-contratos.md#no-contrato-cada-pedido-tem-os-parâmetros-e-as-respostas) e [O que chega no pedido verifica-se à entrada](../04-api-express-e-contratos.md#o-que-chega-no-pedido-verifica-se-à-entrada).

### Exercício 2: escrever um pedido no contrato

Abre o `contrato-da-api.md` da pasta. Falta-lhe a forma de uma equipa, em JSON, e o pedido `GET /api/equipas/:id`, que mostra uma equipa. Escreve os dois, com as mesmas tabelas dos outros pedidos: a dos parâmetros e a das respostas.

Quem ler só o teu contrato tem de saber o que responde a API a `/api/equipas/3`, a `/api/equipas/9`, a `/api/equipas/0` e a `/api/equipas/x`.

Rever: [O contrato diz o que a API aceita e o que responde](../04-api-express-e-contratos.md#o-contrato-diz-o-que-a-api-aceita-e-o-que-responde) e [No contrato, cada pedido tem os parâmetros e as respostas](../04-api-express-e-contratos.md#no-contrato-cada-pedido-tem-os-parâmetros-e-as-respostas).

### Exercício 3: um filtro novo

A comissão do torneio quer ver os jogos de uma equipa: `GET /api/jogos?equipa=3` dá os jogos da equipa 3, os que fez em casa e os que fez fora. Acrescenta o filtro `equipa` à tabela dos parâmetros de `GET /api/jogos`, com o tipo, os valores válidos e o que quer dizer.

O que responde a API a `/api/jogos?equipa=9`, se não existe nenhuma equipa 9? Decide o código e o corpo. Se a tabela das respostas ainda não o disser, acrescenta-lhe uma linha. Por baixo dela, justifica a decisão numa frase.

Rever: [O contrato diz o que a API aceita e o que responde](../04-api-express-e-contratos.md#o-contrato-diz-o-que-a-api-aceita-e-o-que-responde).

## As equipas, camada a camada

Os ficheiros das camadas têm o nome da API, `torneio`, porque cada um trata das equipas e dos jogos: `src/services/torneio.service.js`, `src/controllers/torneio.controller.js` e `src/rotas/torneio.rotas.js`.

### Exercício 4: o service das equipas

Cria o service com duas funções, exportadas. A `listarEquipas()` devolve as equipas todas. A `obterEquipa(id)` recebe um número e devolve a equipa, ou `null` se ela não existir.

Experimenta-o sem servidor, com `node experimentar-service.js`. Aparecem as quatro equipas, a equipa 10.º DS e `null`.

Rever: [As camadas ligam-se com `export` e `import`](../04-api-express-e-contratos.md#as-camadas-ligam-se-com-export-e-import) e [O service fica com as regras, sem `req` nem `res`](../04-api-express-e-contratos.md#o-service-fica-com-as-regras-sem-req-nem-res).

### Exercício 5: a lista das equipas

Cria o controller e o router, e monta o router no `server.js`, para a API responder a `GET /api/equipas`.

Com `node pedidos.js 5`, o `/api/estado` continua a responder, e o `/api/equipas` dá 200, com as quatro equipas.

O router do guia só tinha atrações e montava-se em `/api/atracoes`. Este vai ter as equipas e, a partir do exercício 8, os jogos. Em que caminho o montas, e porquê? Responde no `respostas-04.md`.

Rever: [As rotas ficam num router, que o `server.js` monta](../04-api-express-e-contratos.md#as-rotas-ficam-num-router-que-o-serverjs-monta).

### Exercício 6: uma equipa

Acrescenta o pedido `GET /api/equipas/:id`, como o escreveste no contrato.

Com `node pedidos.js 6`:

| Pedido | Resposta |
| --- | --- |
| `/api/equipas/3` | 200, com a equipa 10.º DS |
| `/api/equipas/9` | 404 |
| `/api/equipas/0` | 400 |
| `/api/equipas/x` | 400 |
| `/api/equipas/1.5` | 400 |

Cada erro tem a forma do contrato, com uma mensagem que diz o que está mal. Olha também para o terminal da API, que não pode mostrar nenhum erro, neste exercício e nos seguintes.

Rever: [O controller verifica o pedido e escolhe a resposta](../04-api-express-e-contratos.md#o-controller-verifica-o-pedido-e-escolhe-a-resposta) e [O `Number` transforma um texto vazio em 0](../04-api-express-e-contratos.md#o-number-transforma-um-texto-vazio-em-0).

### Exercício 7: o caminho que não existe

Faz com que a API cumpra a última linha do contrato, a de qualquer outro pedido.

Com `node pedidos.js 7`, o `/api/equipa`, o `/equipas` e o `/api/equipas/3/jogadores` dão 404, com `{"erro":"Rota não encontrada"}`. O `/api/estado` e o `/api/equipas/3` respondem como antes.

Rever: [O middleware final fica depois de todas as rotas](../04-api-express-e-contratos.md#o-middleware-final-fica-depois-de-todas-as-rotas).

## Os jogos

### Exercício 8: os jogos de uma jornada

Acrescenta à API o pedido `GET /api/jogos`, por agora só com o filtro `jornada`.

Com `node pedidos.js 8`:

| Pedido | Resposta |
| --- | --- |
| `/api/jogos` | 200, os quatro jogos |
| `/api/jogos?jornada=1` | 200, os jogos 1 e 2 |
| `/api/jogos?jornada=7` | o que diz o contrato |
| `/api/jogos?jornada=0` | o que diz o contrato |
| `/api/jogos?jornada=` | o que diz o contrato |
| `/api/jogos?jornada=1.5` | o que diz o contrato |
| `/api/jogos?jornada=2x` | o que diz o contrato |
| `/api/equipas` | 200, como antes |

Rever: [O que chega no pedido verifica-se à entrada](../04-api-express-e-contratos.md#o-que-chega-no-pedido-verifica-se-à-entrada) e [O service fica com as regras, sem `req` nem `res`](../04-api-express-e-contratos.md#o-service-fica-com-as-regras-sem-req-nem-res).

### Exercício 9: os outros dois filtros

Acrescenta os filtros `golos` e `equipa`. Podem vir juntos, e com a `jornada`.

Com `node pedidos.js 9`:

| Pedido | Resposta |
| --- | --- |
| `/api/jogos?golos=3` | 200, os jogos 1, 2 e 4 |
| `/api/jogos?golos=4` | 200, os jogos 1, 2 e 4 |
| `/api/jogos?golos=5` | 200, nenhum jogo |
| `/api/jogos?golos=0` | 200, os quatro jogos |
| `/api/jogos?golos=`, `?golos=-1` e `?golos=2.5` | 400 |
| `/api/jogos?equipa=3` | 200, os jogos 2 e 3 |
| `/api/jogos?equipa=3&jornada=2` | 200, só o jogo 3 |
| `/api/jogos?equipa=1&golos=4` | 200, só o jogo 1 |
| `/api/jogos?jornada=2&golos=4` | 200, só o jogo 4 |
| `/api/jogos?equipa=9` | o que decidiste no exercício 3 |
| `/api/jogos?equipa=0`, `?equipa=` e `?equipa=x` | 400 |

Faz também os pedidos do exercício 1, com `node pedidos.js 1`. Se alguma resposta não for a que previste, vê se o engano está na previsão ou no teu código.

Rever: [O `Number` transforma um texto vazio em 0](../04-api-express-e-contratos.md#o-number-transforma-um-texto-vazio-em-0) e [Cada linha do contrato verifica-se com um pedido](../04-api-express-e-contratos.md#cada-linha-do-contrato-verifica-se-com-um-pedido).

## Corrigir e juntar tudo

### Exercício 10: encontra os erros

O `exercicio-10.js` tem outra API, a dos campos onde se joga, num só ficheiro. O controller tem três erros, e nenhum dá uma mensagem no terminal. O contrato está nos comentários do início. Com `node exercicio-10.js`, o programa faz sete pedidos e mostra as respostas. Compara-as com o contrato, e corrige os três erros.

Escolhe depois um dos três, o que mais te custou a descobrir, e escreve sobre ele três linhas, num comentário no fim do ficheiro. Na primeira vai o pedido, com o que devia responder e o que respondeu. Na segunda, a causa, e na terceira, a linha antes e depois da correção.

Rever: [O controller verifica o pedido e escolhe a resposta](../04-api-express-e-contratos.md#o-controller-verifica-o-pedido-e-escolhe-a-resposta).

<details>
<summary>Pista</summary>

Escolhe um pedido que respondeu mal e segue-o de cabeça, linha a linha, desde a função do controller até à resposta.

</details>

### Exercício 11: as cores das equipas

Acrescenta à API o pedido `GET /api/equipas/cores`, que já está no contrato e dá as cores das camisolas.

Com `node pedidos.js 11`:

| Pedido | Resposta |
| --- | --- |
| `/api/equipas/cores` | 200, com `["azul","vermelho","verde","amarelo"]` |
| `/api/equipas/3` | 200, com a equipa 10.º DS, como antes |
| `/api/equipas/x` | 400, como antes |

Muda a cor de uma equipa, nos dados, e pede outra vez as cores: a resposta também muda. No fim, repõe a cor.

Rever: [As rotas ficam num router, que o `server.js` monta](../04-api-express-e-contratos.md#as-rotas-ficam-num-router-que-o-serverjs-monta).

### Exercício 12: os empates e um jogo

Faltam dois pedidos do contrato: `GET /api/jogos/empates` e `GET /api/jogos/:id`. Acrescenta-os.

Com `node pedidos.js 12`:

| Pedido | Resposta |
| --- | --- |
| `/api/jogos/empates` | 200, só o jogo 2 |
| `/api/jogos/3` | 200, o jogo 3 |
| `/api/jogos/99` | 404 |
| `/api/jogos/0`, `/api/jogos/1.5` e `/api/jogos/abc` | 400 |
| `/api/jogos/empate`, sem o `s` | 400 |

Porque é que o último pedido dá 400, e não o 404 de um caminho que não existe? Responde no `respostas-04.md`.

Rever: [As rotas ficam num router, que o `server.js` monta](../04-api-express-e-contratos.md#as-rotas-ficam-num-router-que-o-serverjs-monta).

### Exercício 13: os pontos de uma equipa

A comissão do torneio quer saber os pontos de cada equipa. Uma vitória vale 3 pontos, um empate 1 e uma derrota 0. Acrescenta o pedido `GET /api/equipas/:id/pontos`, primeiro ao contrato e depois à API. A forma do JSON da resposta é decisão tua, e o contrato di-la.

Com `node pedidos.js 13`:

| Pedido | Resposta |
| --- | --- |
| `/api/equipas/1/pontos` | 200, com 3 pontos |
| `/api/equipas/2/pontos` | 200, com 3 pontos |
| `/api/equipas/3/pontos` | 200, com 4 pontos |
| `/api/equipas/4/pontos` | 200, com 1 ponto |
| `/api/equipas/9/pontos` | 404 |
| `/api/equipas/0/pontos`, `/api/equipas/1.5/pontos` e `/api/equipas/x/pontos` | 400 |
| `/api/equipas/3` | 200, só com o `id`, o `nome` e a `cor`, como antes |

Muda depois o resultado do jogo 3, nos dados, para 1 a 1. Prevê os pontos de cada equipa, faz os pedidos outra vez e confere. No fim, repõe o 0 a 1.

Rever: [O service fica com as regras, sem `req` nem `res`](../04-api-express-e-contratos.md#o-service-fica-com-as-regras-sem-req-nem-res) e [Exemplo guiado: do contrato às respostas verificadas](../04-api-express-e-contratos.md#exemplo-guiado-do-contrato-às-respostas-verificadas).

<details>
<summary>Pista</summary>

Os jogos que contam para os pontos de uma equipa já os sabes escolher. São os do filtro `equipa` do exercício 9.

</details>

<details>
<summary>Pista</summary>

Num jogo em que a equipa é a da casa, os golos marcados são os `golosCasa`; se for a de fora, são os `golosFora`.

</details>

## Desafios

### Desafio 1: os jogos com os nomes

A interface React vai mostrar os jogos assim: "12.º IG 3 - 1 11.º IG". Com o contrato atual, o React recebe os números das equipas, e teria de pedir cada equipa à parte para saber o nome.

A API passa a poder devolver os jogos com os nomes das equipas. Como, decides tu: um parâmetro de pesquisa novo em `GET /api/jogos`, ou um caminho novo? A decisão fica no contrato, com a forma do JSON e, por baixo, a razão da tua escolha. O `/api/jogos` sem nada tem de continuar a responder como antes, mesmo depois de alguém pedir os jogos com os nomes.

### Desafio 2: a classificação

Acrescenta ao contrato e à API o pedido `GET /api/classificacao`, com as quatro equipas por ordem. A forma do JSON é decisão tua. Primeiro vêm as que têm mais pontos. Entre equipas com os mesmos pontos, vem primeiro a que tem a maior diferença entre golos marcados e sofridos. Com os dados do torneio, a ordem é 10.º DS, 11.º IG, 12.º IG e 11.º PI. Se a ordem sair trocada, faz as contas de uma equipa à mão antes de mexeres no código.

Muda depois o jogo 4 para 5 a 4, nos dados, e pede outra vez a classificação: a 12.º IG passa à frente da 11.º IG. O `/api/equipas` tem de continuar a dar as equipas pela ordem de sempre, antes e depois destes pedidos.

Para saber mais: [o método `sort`, com uma função que compara dois elementos, na MDN](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/sort).

## Critérios de conclusão

- Os exercícios 1, 5 e 12 estão respondidos no `respostas-04.md`.
- O `contrato-da-api.md` tem a forma de uma equipa, os pedidos de uma equipa e dos pontos, o filtro `equipa` e a resposta à equipa 9, justificada.
- Os pedidos dos exercícios 5 a 9 e 11 a 13 dão o que dizem as tabelas e o contrato, sem nenhum erro no terminal da API.
- O service não usa `req` nem `res`, e o controller não usa os dados diretamente nem passa ao service o `req.query` inteiro.
- O `exercicio-10.js` dá as sete respostas certas e acaba com as três linhas sobre um erro.
- Entregas a pasta, sem a `node_modules`.

![Rodapé](../../imagens/rodape.png)
