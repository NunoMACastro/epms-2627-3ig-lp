![Cabeçalho](../../imagens/cabecalho.png)

# Ficha de exercícios: Queries e paginação

Treinas, no clube de videojogos da escola, a lista paginada de uma API: os parâmetros, o filtro, a ordem com desempate, o salto e o total. Os exercícios 1 a 12 são obrigatórios, por esta ordem. Trabalhas numa cópia da pasta [clube-api-ficha-06](../../exemplos/acesso-a-dados/clube-api-ficha-06/README.md), dos exemplos, e as respostas escritas ficam num `respostas-06.md`, dentro dela. Para rever: o [guia do tema](../06-queries-e-paginacao.md) e o [laboratório](../laboratorios/06-queries-e-paginacao-laboratorio.md).

## O cenário

O clube de videojogos da escola, que conheces da ficha do tema 05, comprou mais quatro jogos e quer uma lista paginada na `clube-api`. Acrescentou também a regra que faltava: não há dois jogos com o mesmo título. Os jogos são estes dez:

| `titulo` | `genero` | `jogadoresMax` | `disponivel` | `requisicoes` |
| --- | --- | ---: | --- | ---: |
| Minecraft | Construção | 8 | `true` | 14 |
| Mario Kart 8 | Corrida | 4 | `false` | 21 |
| Tetris | Puzzle | 1 | `true` | 3 |
| Rocket League | Desporto | 4 | `true` | 9 |
| Among Us | Festa | 15 | `true` | 0 |
| Overcooked 2 | Festa | 4 | `false` | 6 |
| EA Sports FC 25 | Desporto | 4 | `true` | 14 |
| Portal 2 | Puzzle | 2 | `false` | 9 |
| Just Dance 2025 | Festa | 6 | `true` | 6 |
| Stardew Valley | Construção | 4 | `true` | 3 |

O contrato da lista é este:

**GET /api/jogos.** Lista os jogos, uma página de cada vez. Primeiro vêm os mais requisitados, e os jogos com as mesmas requisições vêm pelo título, de A a Z.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `genero` | pesquisa | texto | não | `Construção`, `Corrida`, `Puzzle`, `Desporto` ou `Festa`, uma só vez |
| `disponivel` | pesquisa | booleano | não | `true` ou `false` |
| `jogadores` | pesquisa | inteiro | não | de 1 a 16; só aparecem os jogos em que podem jogar pelo menos esses jogadores |
| `pagina` | pesquisa | inteiro | não | 1 ou mais; sem ele, 1 |
| `limite` | pesquisa | inteiro | não | de 1 a 6; sem ele, 3 |

Os outros parâmetros são ignorados. A resposta é `{ pagina, limite, total, totalPaginas, jogos }`, e cada jogo da lista traz só o `_id`, o `titulo`, o `genero` e o `disponivel`. Responde 200 com os parâmetros válidos, mesmo sem jogos, e 400 quando um parâmetro tem um valor que não é válido, ou vem repetido.

A API da pasta corre sem o Atlas. O modelo `Jogo` guarda os dez jogos em memória e usa-se como um modelo do Mongoose: o código que escreves no repository é o que escreverias com ele. O "Como correr" do README diz como se liga a API, em `http://localhost:3006`.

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

### Exercício 2: o par que muda de página

Um colega escreveu a ordem da lista assim, sem mais nada: `{ requisicoes: -1 }`.

a) Com três jogos por página, há um par de jogos em que um pode aparecer em duas páginas seguidas e o outro em nenhuma. Quais são, entre que páginas, e porquê?

b) No clube, o título pode desempatar. Que regra o permite? E se o clube deixasse de ter essa regra, que campo acrescentavas à ordem?

Rever: [A ordenação precisa de um desempate](../06-queries-e-paginacao.md#a-ordenação-precisa-de-um-desempate).

### Exercício 3: que índice serve a lista

Quase todos os pedidos à lista do clube trazem o `?genero=`. Com a consulta `Jogo.find({ genero: "Festa" }).explain("executionStats")`, o relatório diz que a base devolveu 3 jogos e leu 10.

a) Que campo indexas, e o que escreves no schema? Depois do índice, que dois números esperas do mesmo relatório? E com o filtro `{ genero: "Festa", disponivel: true }`, quantos jogos devolve a base, e quantos lê?

b) A regra dos títulos que não se repetem pode ficar também na base. O que escreves no schema, e o que passa a base a fazer, além de encontrar um jogo pelo título sem ler os outros?

c) Um colega propõe um índice em cada campo do jogo, "para ficar tudo rápido". Porque é que não se faz assim?

Este exercício é só escrito: o modelo da pasta não tem schema nem `explain`.

Rever: [Um índice poupa trabalho à base](../06-queries-e-paginacao.md#um-índice-poupa-trabalho-à-base).

## A lista do clube

A `clube-api` responde a `/api/jogos` com os jogos todos e com todos os campos. Nos exercícios 4 a 10, a lista passa a cumprir o contrato, uma parte de cada vez.

Quem escolhe, ordena e corta a lista é a base, na consulta do repository. Depois do `await`, já não há `filter`, `sort`, `slice` nem `map`. O terminal ajuda a confirmar: a cada consulta, mostra o que saiu da base, como `Da base, Jogo.find: 10 documentos, com _id, titulo, genero, ...`.

### Exercício 4: só os campos da lista

Faz com que cada jogo da lista traga só os campos que o contrato diz.

`/api/jogos` passa a dar dez jogos como este:

```json
{ "_id": "6ae513e90dbc3fc3739b880c", "titulo": "Minecraft", "genero": "Construção", "disponivel": true }
```

No terminal, os jogos já saem da base só com esses quatro campos.

Rever: [A lista leva só os campos que usa](../06-queries-e-paginacao.md#a-lista-leva-só-os-campos-que-usa).

### Exercício 5: a ordem do contrato

Põe a lista pela ordem do contrato, com o desempate.

O primeiro jogo passa a ser o Mario Kart 8, e o último, o Among Us. O Portal 2 vem antes do Rocket League. Os dez vêm pela ordem que usaste no exercício 1.

Rever: [A ordenação precisa de um desempate](../06-queries-e-paginacao.md#a-ordenação-precisa-de-um-desempate).

### Exercício 6: o número da página

A lista passa a aceitar o parâmetro `pagina`, com os valores do contrato. Neste exercício, só se verifica: quando o valor serve, a resposta continua a ser a lista inteira.

| Pedido | Resposta |
| --- | --- |
| `/api/jogos` | 200 |
| `/api/jogos?pagina=2` | 200 |
| `/api/jogos?pagina=0` | 400, com uma mensagem que fala da `pagina` |
| `/api/jogos?pagina=1.5` | 400 |
| `/api/jogos?pagina=` | 400 |
| `/api/jogos?pagina=1&pagina=2` | 400 |

A `paraInteiro` do tema 04 já está no controller.

Rever: [Cada parâmetro passa ao seu tipo](../06-queries-e-paginacao.md#cada-parâmetro-passa-ao-seu-tipo).

### Exercício 7: três jogos de cada vez

Cada resposta passa a trazer só os três jogos da página pedida.

As páginas 1 a 4 juntas dão os dez jogos, cada um uma vez, e a página 5 vem vazia. No terminal, nenhuma consulta devolve mais de três documentos.

Rever: [Uma página salta e limita](../06-queries-e-paginacao.md#uma-página-salta-e-limita).

### Exercício 8: quantas páginas há

A resposta passa a ter a forma do contrato, `{ pagina, limite, total, totalPaginas, jogos }`, com o limite de 3.

O `total` não muda de página para página, e o `totalPaginas` também não. A última página que o `totalPaginas` anuncia tem pelo menos um jogo, e a seguinte vem vazia.

Rever: [O total diz quantas páginas há](../06-queries-e-paginacao.md#o-total-diz-quantas-páginas-há).

### Exercício 9: os jogos de um género

A lista passa a aceitar o parâmetro `genero`, com os valores do contrato.

| Pedido | Resposta |
| --- | --- |
| `/api/jogos?genero=Festa` | 200, com três jogos, todos de Festa, `total` 3 e `totalPaginas` 1 |
| `/api/jogos?genero=Construção` | 200, com dois jogos, os dois de Construção, e `total` 2 |
| `/api/jogos?genero=festa` | 400, com uma mensagem que fala do `genero` |
| `/api/jogos?genero=Festa&genero=Puzzle` | 400 |

Rever: [O servidor constrói o filtro](../06-queries-e-paginacao.md#o-servidor-constrói-o-filtro) e [Cada parâmetro passa ao seu tipo](../06-queries-e-paginacao.md#cada-parâmetro-passa-ao-seu-tipo).

### Exercício 10: os outros três parâmetros

Faltam o `disponivel`, o `jogadores` e o `limite`. Acrescenta-os à lista.

| Pedido | Resposta |
| --- | --- |
| `/api/jogos?disponivel=false` | 200, com `total` 3 |
| `/api/jogos?disponivel=1` | 400 |
| `/api/jogos?jogadores=4` | 200, com `total` 8 |
| `/api/jogos?jogadores=16` | 200, com `total` 0 |
| `/api/jogos?jogadores=0` | 400 |
| `/api/jogos?jogadores=17` | 400 |
| `/api/jogos?limite=6&pagina=2` | 200, com quatro jogos e `totalPaginas` 2 |
| `/api/jogos?limite=7` | 400 |
| `/api/jogos?ordem=titulo` | 200, igual à resposta sem parâmetros |

Faz também `/api/jogos?genero=Festa&disponivel=true&jogadores=6`. Que jogos vêm, e que duas razões deixam o Overcooked 2 de fora?

A lista cumpre agora o contrato todo. Faz os sete pedidos do exercício 1 e compara com o que escreveste. Se houver diferenças, descobre quem se enganou: tu ou a API.

Rever: [Cada parâmetro passa ao seu tipo](../06-queries-e-paginacao.md#cada-parâmetro-passa-ao-seu-tipo) e [O servidor constrói o filtro](../06-queries-e-paginacao.md#o-servidor-constrói-o-filtro).

<details>
<summary>Pista</summary>

O `jogadores` não tem o nome de nenhum campo dos jogos. Lê outra vez, no contrato, que jogos é que ele escolhe.

</details>

## Corrigir e juntar tudo

### Exercício 11: encontra os erros

O `exercicio-11.js` tem outra lista do clube, a dos acessórios, com quatro erros nas funções. Os comentários do início dizem o que a lista devia fazer. Com `node exercicio-11.js`, o programa mostra cinco casos e o que cada um deu. Corrige os quatro erros.

Depois, escreve sobre um só dos erros, o que te deu mais trabalho a encontrar. São três linhas, num comentário no fim do ficheiro: o caso, com o que devia dar e o que deu; a causa; e a linha que mudaste, antes e depois.

Rever: [Uma página salta e limita](../06-queries-e-paginacao.md#uma-página-salta-e-limita) e [O total diz quantas páginas há](../06-queries-e-paginacao.md#o-total-diz-quantas-páginas-há).

<details>
<summary>Pista</summary>

Escreve primeiro os sete acessórios por nome, em grupos de três. Depois compara cada caso com eles e com as regras do contrato.

</details>

### Exercício 12: o ecrã da entrada

Queremos um pedido novo para o ecrã que está à entrada do clube, `GET /api/jogos/para-levar`: a lista dos jogos que se podem levar hoje.

A lista tem só os jogos disponíveis. Primeiro vêm os que dão para mais jogadores, e os que dão para os mesmos vêm pelo título, de A a Z. São quatro por página, e a página pede-se com o parâmetro `pagina`, com as regras de `/api/jogos`. De cada jogo, o ecrã mostra só o título e o número de jogadores, sem o `_id`. A resposta tem esta forma:

```json
{ "pagina": 2, "total": 7, "totalPaginas": 2, "jogos": [{ "titulo": "Rocket League", "jogadoresMax": 4 }, { "titulo": "Stardew Valley", "jogadoresMax": 4 }, { "titulo": "Tetris", "jogadoresMax": 1 }] }
```

O pedido recusa, com 400, uma `pagina` que não seja um número inteiro, 1 ou mais, e ignora os outros parâmetros. O `/api/jogos` continua a responder como antes.

Rever: [Exemplo guiado: a lista das atrações, página a página](../06-queries-e-paginacao.md#exemplo-guiado-a-lista-das-atrações-página-a-página).

## Desafios

### Desafio 1: em que página está um jogo

O clube quer pôr na ficha de cada jogo uma ligação "ver na lista", que abre a página da lista onde o jogo aparece, com três jogos por página. Para isso, a API tem de contar quantos jogos vêm antes dele na ordem do contrato. O MongoDB tem o operador `$or`, que recebe uma lista de condições e escolhe os documentos que cumprem pelo menos uma. O `$lt` também compara textos, pela mesma ordem do `sort`.

Cria o ficheiro `desafio-1.js`, na raiz da pasta, e importa nele o modelo `Jogo`. Escreve uma função que recebe um jogo, com todos os campos, e devolve o número da página da lista em que ele está. Experimenta-a com os dez jogos que o `Jogo.find({})` devolve, e não só com um, e confere com o exercício 1.

## Critérios de conclusão

- Os exercícios 1, 2 e 3 e a pergunta do 10 estão respondidos no `respostas-06.md`, e os três últimos com o porquê.
- O `/api/jogos` responde o que dizem as tabelas dos exercícios 6, 9 e 10, e as páginas 1 a 4 dão os dez jogos, cada um uma vez. No terminal, a base devolve só os jogos e os campos de cada página.
- O `exercicio-11.js` dá as cinco respostas certas e acaba com as três linhas sobre um erro.
- O `/api/jogos/para-levar` dá os sete jogos disponíveis em duas páginas, pela ordem pedida.
- Entregas a pasta, sem a `node_modules`.

![Rodapé](../../imagens/rodape.png)
