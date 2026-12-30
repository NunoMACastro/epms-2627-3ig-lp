![Cabeçalho](../../imagens/cabecalho.png)

# Ficha de exercícios: Ligação segura, CRUD e regras de domínio

A API do clube de videojogos da escola só sabe listar. Fazes com que crie, altere e apague jogos, recuse o que não cumpre as regras do clube e registe empréstimos. Os exercícios 1 a 13 são obrigatórios e fazem-se por ordem. Trabalhas numa cópia da pasta [clube-api-ficha-05](../../exemplos/acesso-a-dados/clube-api-ficha-05/README.md), dos exemplos, e as respostas escritas ficam num `respostas-05.md`, dentro dela. Para rever: o [guia do tema](../05-ligacao-segura-crud-e-regras-de-dominio.md) e o [laboratório](../laboratorios/05-ligacao-segura-crud-e-regras-de-dominio-laboratorio.md).

## O cenário

O clube de videojogos da escola, que conheces da ficha de revisão, passou os jogos para o MongoDB e tem uma API em camadas, a `clube-api`. Na base de teste, a coleção `jogos` tem estes seis, sempre com os mesmos `_id`:

| `_id` | `titulo` | `genero` | `jogadoresMax` | `disponivel` | `requisicoes` |
| --- | --- | --- | ---: | --- | ---: |
| `6ae513e90dbc3fc3739b880c` | Minecraft | Construção | 8 | `true` | 14 |
| `6ae513e90dbc3fc3739b880d` | Mario Kart 8 | Corrida | 4 | `false` | 21 |
| `6ae513e90dbc3fc3739b880e` | Tetris | Puzzle | 1 | `true` | 3 |
| `6ae513e90dbc3fc3739b880f` | Rocket League | Desporto | 4 | `true` | 9 |
| `6ae513e90dbc3fc3739b8810` | Among Us | Festa | 15 | `true` | 0 |
| `6ae513e90dbc3fc3739b8811` | Overcooked 2 | Festa | 4 | `false` | 6 |

Um jogo com o `disponivel` a `false` está emprestado. O contrato diz isto sobre os campos de um jogo:

| Campo | Tipo | Regras |
| --- | --- | --- |
| `titulo` | texto | obrigatório; até 50 carateres, sem contar os espaços do início e do fim |
| `genero` | texto | obrigatório; `Construção`, `Corrida`, `Puzzle`, `Desporto` ou `Festa` |
| `jogadoresMax` | inteiro | obrigatório; de 1 a 16 |
| `disponivel` | booleano | obrigatório; `true` ou `false` |
| `requisicoes` | inteiro | contado pela API, que o põe a 0 num jogo novo e o aumenta em cada empréstimo; nunca é negativo e nunca vem no corpo de um pedido |

E isto sobre os pedidos:

| Pedido | Respostas |
| --- | --- |
| `GET /api/jogos/:id` | 200 com o jogo; 400 se o `id` não tiver a forma de um ObjectId; 404 se não existir |
| `POST /api/jogos` | 201 com o jogo criado; 400 se o corpo não cumprir o contrato |
| `PATCH /api/jogos/:id` | 200 com o jogo alterado; 400, também quando o corpo não traz nenhum campo; 404 |
| `DELETE /api/jogos/:id` | 204 sem corpo; 400; 404; 409 se o jogo estiver emprestado, porque ainda não voltou ao clube |

Cada resposta de erro tem a forma `{ "erro": "..." }`, com uma mensagem em português que diz o que está mal.

A pasta traz um programa que faz os pedidos por ti: com a API ligada, `node pedidos.js 4` faz os do exercício 4 e mostra cada resposta. No terminal da API, cada linha começada por `Na base` é uma operação que chegou à base de dados. A API reinicia quando guardas um ficheiro da pasta `src`, e a base volta aos seis jogos. Faz isso antes de repetires os pedidos de um exercício, porque alguns mudam a base.

## Ler e decidir

### Exercício 1: ler o contrato

Para cada pedido, escreve o código da resposta e, numa linha, porquê. Os pedidos fazem-se pela ordem da tabela, e cada um parte da base como o anterior a deixou.

| N.º | Pedido | Corpo |
| ---: | --- | --- |
| 1 | `GET /api/jogos/6ae513e90dbc3fc3739b880c` | sem corpo |
| 2 | `GET /api/jogos/minecraft` | sem corpo |
| 3 | `GET /api/jogos/6AE513E90DBC3FC3739B880C` | sem corpo |
| 4 | `POST /api/jogos` | `{ "titulo": "Fall Guys", "genero": "Festa", "jogadoresMax": 4, "disponivel": true }` |
| 5 | `POST /api/jogos` | `{ "titulo": "Fall Guys", "genero": "Festa", "jogadoresMax": 4, "disponivel": true, "requisicoes": 0 }` |
| 6 | `PATCH /api/jogos/6ae513e90dbc3fc3739b880e` | `{ "jogadoresMax": 0 }` |
| 7 | `PATCH /api/jogos/6ae513e90dbc3fc3739b880e` | `{ "disponivel": "false" }` |
| 8 | `DELETE /api/jogos/6ae513e90dbc3fc3739b880d` | sem corpo |
| 9 | `DELETE /api/jogos/6ae513e90dbc3fc3739b880e` | sem corpo |
| 10 | `GET /api/jogos/6ae513e90dbc3fc3739b880e` | sem corpo |

Rever: [O contrato ganha criar, alterar e apagar](../05-ligacao-segura-crud-e-regras-de-dominio.md#o-contrato-ganha-criar-alterar-e-apagar) e [Uma regra que precisa da base fica no service](../05-ligacao-segura-crud-e-regras-de-dominio.md#uma-regra-que-precisa-da-base-fica-no-service).

<details>
<summary>Pista</summary>

Em cada pedido, segue a ordem das verificações do controller: primeiro a forma do `id`, depois a lista fechada, depois as regras do schema ou do service.

</details>

### Exercício 2: em que camada fica cada regra

Para cada regra do clube, escreve onde fica, no controller, no schema ou no service, e uma frase que diga porquê. A última é uma regra que o clube quer acrescentar à API, e que o contrato ainda não tem.

1. O `jogadoresMax` é um número inteiro.
2. O `jogadoresMax` vai de 1 a 16.
3. O corpo de um pedido não traz o campo `requisicoes`.
4. O género é um dos cinco do clube.
5. Um jogo emprestado não se apaga.
6. Não há dois jogos com o mesmo título.

Rever: [As regras de cada campo ficam no schema](../05-ligacao-segura-crud-e-regras-de-dominio.md#as-regras-de-cada-campo-ficam-no-schema) e [Uma regra que precisa da base fica no service](../05-ligacao-segura-crud-e-regras-de-dominio.md#uma-regra-que-precisa-da-base-fica-no-service).

<details>
<summary>Pista</summary>

Pergunta, para cada regra, se ela é sobre a forma do pedido, sobre o valor de um campo, ou se precisa de ir à base ver o estado dos dados.

</details>

### Exercício 3: o que se guarda sobre quem leva um jogo

O clube quer registar quem leva cada jogo. Um colega propôs guardar, em cada empréstimo, estes campos:

```json
{
  "jogoId": "6ae513e90dbc3fc3739b880d",
  "nomeAluno": "Aluno Exemplo",
  "numeroAluno": 1234,
  "turma": "11.º IG",
  "email": "aluno.exemplo@escola.example",
  "dataNascimento": "2009-03-14",
  "morada": "Rua Exemplo, 1",
  "telemovel": "910000000",
  "dataRequisicao": "2026-11-04",
  "dataDevolucao": "2026-11-11"
}
```

O único ecrã que vai usar estes dados é o do professor responsável. Para cada jogo emprestado, mostra o nome do aluno, a turma e a data em que tem de o devolver. Quando um jogo não é devolvido a tempo, o professor fala com o aluno na escola.

a) Que campos são dados pessoais?

b) Que campos deixavas de guardar? Para cada um, diz porquê numa frase.

c) Quem consegue ver estes dados, além do professor responsável? Pensa na base de dados, e não só no ecrã.

d) Os dados do exemplo são inventados. Porque é que a base de teste do clube não pode ter os dados de alunos verdadeiros, nem os dos teus colegas?

Rever: [Só se guarda o dado pessoal que um ecrã usa](../05-ligacao-segura-crud-e-regras-de-dominio.md#só-se-guarda-o-dado-pessoal-que-um-ecrã-usa).

## A API passa a cumprir o contrato

### Exercício 4: um jogo pelo `_id`

Acrescenta à API o pedido `GET /api/jogos/:id`, nas quatro camadas.

Com `node pedidos.js 4`:

| O `id` pedido | Resposta |
| --- | --- |
| o do Minecraft | 200, com o Minecraft |
| o mesmo, em maiúsculas | 200, com o Minecraft |
| `minecraft` | 400 |
| `zzzzzzzzzzzzzzzzzzzzzzzz` | 400 |
| `000000000000000000000000` | 404 |

Rever: [O repository troca o array pela base de dados](../05-ligacao-segura-crud-e-regras-de-dominio.md#o-repository-troca-o-array-pela-base-de-dados) e [A forma do `_id` verifica-se antes de ir à base](../05-ligacao-segura-crud-e-regras-de-dominio.md#a-forma-do-_id-verifica-se-antes-de-ir-à-base).

### Exercício 5: a lista fechada do clube

Cria o ficheiro `src/controllers/campos.js` e escreve nele a função `lerCamposDoJogo(corpo)`, exportada. Lê do corpo de um pedido só os campos que o contrato deixa vir, cada um com o tipo certo. Devolve `{ erro }`, com uma mensagem que diz qual é o campo, ao primeiro problema, ou `{ dados }`, com os campos lidos. As regras dos valores, como os limites e os géneros, ficam para o schema.

Com `node experimentar-campos.js`, a função corre com dez corpos. Compara cada linha com o contrato: umas dão um `erro`, que fala de um campo ou do corpo, e outras os `dados`.

O Mongoose converte o texto `"false"` no booleano `false`, sem dar erro. O que acontecia a um `PATCH` com `"disponivel": "false"` se a tua função não verificasse o tipo do `disponivel`? E a um com `"disponivel": "não"`? Responde no `respostas-05.md`.

Rever: [Só passam os campos de uma lista fechada](../05-ligacao-segura-crud-e-regras-de-dominio.md#só-passam-os-campos-de-uma-lista-fechada) e [As regras de cada campo ficam no schema](../05-ligacao-segura-crud-e-regras-de-dominio.md#as-regras-de-cada-campo-ficam-no-schema).

### Exercício 6: as regras do jogo, no schema

O `src/models/jogo.model.js` diz só o tipo de cada campo. Acrescenta-lhe as regras do contrato, com mensagens em português.

O campo `requisicoes` precisa de uma opção que o guia não mostrou. O `default` dá ao campo um valor quando ele não vem: com `default: 0`, um jogo novo começa com 0 requisições.

Com `node experimentar-schema.js`, as regras correm sobre treze jogos. Cada um tem de ser aceite ou recusado como o contrato pede. O primeiro tem de aparecer com `"requisicoes":0`, que ninguém escreveu nos dados.

Rever: [As regras de cada campo ficam no schema](../05-ligacao-segura-crud-e-regras-de-dominio.md#as-regras-de-cada-campo-ficam-no-schema).

<details>
<summary>Pista</summary>

O guia não mostra todas as regras de um schema. A página da validação do Mongoose, em [Para saber mais](../05-ligacao-segura-crud-e-regras-de-dominio.md#para-saber-mais), no fim do guia, tem as outras.

</details>

### Exercício 7: criar um jogo

Acrescenta à API o pedido `POST /api/jogos`, com a tua lista fechada e o teu schema.

Com `node pedidos.js 7`:

| O corpo | Resposta |
| --- | --- |
| o Fall Guys, com os quatro campos | 201, com o jogo criado, que já traz o `_id` e `"requisicoes":0` |
| o Fall Guys, com `"requisicoes": 0` a mais | 400, com uma mensagem que fala do `requisicoes` |
| o Fall Guys, com um `_id` escolhido por quem pede | 400 |
| um jogo sem título | 400 |
| um jogo do género `Terror`, para 0 jogadores | 400, com as duas mensagens que escreveste no schema |
| `[]` | 400 |
| nenhum corpo | 400 |
| um texto que não é JSON | 400 |

O último pedido é a lista, que tem agora sete jogos, com o Fall Guys no fim. Nenhum dos pedidos desta tabela dá 500.

Rever: [O corpo do pedido chega em `req.body`](../05-ligacao-segura-crud-e-regras-de-dominio.md#o-corpo-do-pedido-chega-em-reqbody), [O POST cria o documento e responde 201](../05-ligacao-segura-crud-e-regras-de-dominio.md#o-post-cria-o-documento-e-responde-201) e [O middleware de erros responde em JSON](../05-ligacao-segura-crud-e-regras-de-dominio.md#o-middleware-de-erros-responde-em-json).

<details>
<summary>Pista</summary>

O `server.js` da pasta ainda não tem tudo o que o do guia tem. São duas coisas, em dois sítios.

</details>

### Exercício 8: alterar um jogo

Acrescenta à API o pedido `PATCH /api/jogos/:id`.

Com `node pedidos.js 8`, primeiro no Tetris:

| O pedido | Resposta |
| --- | --- |
| `{ "jogadoresMax": 2 }` | 200, com o Tetris já com `"jogadoresMax":2` |
| `{ "jogadoresMax": 0 }` | 400 |
| `{ "requisicoes": 99 }` | 400 |
| `{ "jogadorMax": 3 }`, com o nome do campo mal escrito | 400 |
| `{}` | 400 |
| `GET` do Tetris | 200, ainda com `"jogadoresMax":2` e `"requisicoes":3` |
| `{ "jogadoresMax": 2 }`, a um jogo que não existe | 404 |
| `{ "jogadoresMax": 2 }`, a `/api/jogos/tetris` | 400 |

Rever: [Alterar um documento pede duas opções](../05-ligacao-segura-crud-e-regras-de-dominio.md#alterar-um-documento-pede-duas-opções).

### Exercício 9: apagar um jogo

Acrescenta à API o pedido `DELETE /api/jogos/:id`, com a regra do clube.

Com `node pedidos.js 9`:

| O pedido | Resposta |
| --- | --- |
| `DELETE` do Mario Kart 8 | 409 |
| `GET` do Mario Kart 8 | 200: continua na base |
| `DELETE` do Tetris | 204, sem corpo |
| `GET` do Tetris | 404 |
| `DELETE` do Tetris, outra vez | 404 |
| `DELETE` de `/api/jogos/tetris` | 400 |

A API cumpre agora o contrato todo. Guarda um ficheiro da pasta `src`, para a base voltar ao princípio, e faz os dez pedidos do exercício 1 com `node pedidos.js 1`. Onde a API não der o que escreveste, procura o engano: pode estar na tua resposta ou no teu código.

Rever: [Uma regra que precisa da base fica no service](../05-ligacao-segura-crud-e-regras-de-dominio.md#uma-regra-que-precisa-da-base-fica-no-service).

### Exercício 10: ver o que vai mudar antes de apagar

O clube quer tirar da coleção os jogos que estão disponíveis e que foram requisitados menos de 10 vezes.

a) Cria o script `src/tirar-parados.js`. Com `node src/tirar-parados.js`, mostra quantos jogos vão sair e os seus títulos, e não apaga nada. São três. Com `node src/tirar-parados.js --apagar`, mostra o mesmo e apaga-os. O filtro escreve-se uma só vez. Nas linhas `Na base`, o filtro do `find` e o do `deleteMany` têm de ser iguais.

A base imitada começa de novo em cada corrida, e por isso os jogos voltam sempre.

b) Um colega escreveu o filtro só com `{ disponivel: true }`. Quantos jogos apagava, e quais?

c) Outro escreveu `{ requisicoes: { $lt: 10 } }`, sem o `disponivel`. Que regra do clube deixava de se cumprir, e porque é que a API não o impedia?

Rever: [Antes de apagar muitos, vê o que o filtro escolhe](../05-ligacao-segura-crud-e-regras-de-dominio.md#antes-de-apagar-muitos-vê-o-que-o-filtro-escolhe).

## Corrigir e juntar tudo

### Exercício 11: encontra os erros

O `exercicio-11.js` trata dos acessórios do clube, com três funções. Cada uma tem um erro, e nenhum dá uma mensagem. O comentário por cima de cada função diz o que ela devia fazer. Com `node exercicio-11.js`, o programa mostra sete casos, com o que a função devolveu e os acessórios que ficaram. Corrige os três erros.

Para um deles, lê o que a documentação do Mongoose diz do `Model.updateOne()`, na página do Model, em [Para saber mais](../05-ligacao-segura-crud-e-regras-de-dominio.md#para-saber-mais).

Escolhe depois um dos três, o que te custou mais a encontrar, e escreve sobre ele três linhas, num comentário no fim do ficheiro. Na primeira vai o caso, com o que devia dar e o que deu. Na segunda, a causa, e na terceira, a linha que mudaste, antes e depois.

Rever: [Antes de apagar muitos, vê o que o filtro escolhe](../05-ligacao-segura-crud-e-regras-de-dominio.md#antes-de-apagar-muitos-vê-o-que-o-filtro-escolhe) e [Alterar um documento pede duas opções](../05-ligacao-segura-crud-e-regras-de-dominio.md#alterar-um-documento-pede-duas-opções).

### Exercício 12: emprestar um jogo

O clube passa a registar os empréstimos, numa coleção nova, `emprestimos`. Guarda só a turma, sem dados de nenhum aluno.

**POST /api/emprestimos.** Empresta um jogo a uma turma. O corpo leva estes três campos, e nenhum outro:

| Campo | Tipo | Regras |
| --- | --- | --- |
| `jogoId` | texto | obrigatório; tem a forma de um ObjectId |
| `turma` | texto | obrigatório; até 20 carateres, sem contar os espaços do início e do fim |
| `dias` | inteiro | obrigatório; de 1 a 14 |

Responde 201 com o empréstimo criado: os três campos, o `titulo` do jogo, copiado pela API, e o `_id`. Responde 400 se o corpo não cumprir as regras, 404 se o jogo não existir e 409 se ele já estiver emprestado.

Quando um empréstimo é aceite, o jogo deixa de estar disponível, e as requisições dele aumentam uma. Um pedido recusado não muda nada na base. Um pedido com dois problemas pode receber o código de qualquer um deles.

Com `node pedidos.js 12`:

| O pedido | Resposta |
| --- | --- |
| o Minecraft, para o 11.º IG, por 7 dias | 201, com `"titulo":"Minecraft"` |
| `GET` do Minecraft | 200, com `"disponivel":false` e `"requisicoes":15` |
| o Minecraft, para o 10.º DS | 409 |
| o Rocket League, por 20 dias, e depois por 0 | 400, as duas vezes |
| o Rocket League, com a turma só com espaços, e depois com 34 carateres | 400, as duas vezes |
| o Rocket League, com `"turma": 11` | 400 |
| o Rocket League, com `"dias": "7"`, depois com 2.5, e depois sem os `dias` | 400, as três vezes |
| o Rocket League, com um `titulo` no corpo, e depois com um `nomeAluno` | 400, as duas vezes |
| `GET` do Rocket League | 200, com `"disponivel":true` e `"requisicoes":9` |
| um `jogoId` que não existe | 404 |
| o `jogoId` `"rocket"` | 400 |
| sem o `jogoId` | 400 |

No terminal da API, estes pedidos fazem um só `emprestimos.insertOne`, o do primeiro.

Rever: [Exemplo guiado: arrancar uma volta](../05-ligacao-segura-crud-e-regras-de-dominio.md#exemplo-guiado-arrancar-uma-volta).

<details>
<summary>Pista</summary>

Os empréstimos têm as suas camadas, cada uma no seu ficheiro, como os jogos, e o router deles monta-se no `server.js`. O service dos empréstimos pode usar os dois repositories, o dos empréstimos e o dos jogos. Para usares a `eIdentificador` nos dois controllers sem a copiares, põe-na num ficheiro à parte, com `export`.

</details>

### Exercício 13: ver um empréstimo e mudar-lhe os dias

A API dos empréstimos ganha mais dois pedidos.

**GET /api/emprestimos/:id.** Mostra um empréstimo. Responde 200 com o empréstimo, 400 se o `id` não tiver a forma de um ObjectId e 404 se não existir.

**PATCH /api/emprestimos/:id.** Muda os dias de um empréstimo. O corpo leva só o campo `dias`, com a regra do exercício 12, e nenhum outro. Responde 200 com o empréstimo já alterado, 400 se o `id` ou o corpo não cumprirem as regras e 404 se o empréstimo não existir.

Com `node pedidos.js 13`, o programa começa por criar um empréstimo, o do Tetris ao 10.º DS, por 7 dias. Depois faz estes pedidos:

| O pedido | Resposta |
| --- | --- |
| `GET` do empréstimo | 200, com `"dias":7` |
| `{ "dias": 14 }` | 200, já com `"dias":14` |
| `{ "dias": 15 }`, e depois `{ "dias": 0 }` | 400, as duas vezes |
| `{ "dias": "10" }`, e depois `{ "dias": 2.5 }` | 400, as duas vezes |
| `{ "dias": 10, "turma": "11.º PI" }`, e depois com o `jogoId` do Minecraft no lugar da turma | 400, as duas vezes |
| `{}` | 400 |
| `GET` do empréstimo | 200, ainda com `"dias":14` e a turma 10.º DS |
| `GET` e `{ "dias": 10 }`, a um empréstimo que não existe | 404, as duas vezes |
| `GET` e `{ "dias": 10 }`, a `/api/emprestimos/tetris` | 400, as duas vezes |

Rever: [A forma do `_id` verifica-se antes de ir à base](../05-ligacao-segura-crud-e-regras-de-dominio.md#a-forma-do-_id-verifica-se-antes-de-ir-à-base) e [Alterar um documento pede duas opções](../05-ligacao-segura-crud-e-regras-de-dominio.md#alterar-um-documento-pede-duas-opções).

## Desafios

### Desafio 1: dois jogos com o mesmo título

A última regra do exercício 2 entra no contrato: não há dois jogos com o mesmo título, e um pedido que crie um repetido recebe 409. A regra vale para o `POST` e para o `PATCH`. Verifica-a no código: a base imitada não tem índices, e um `unique: true` no schema não recusa nada. Com `node pedidos.js desafio-1`:

| O pedido | Resposta |
| --- | --- |
| `POST` de um jogo chamado `Tetris` | 409 |
| `POST` de um jogo chamado `Tetris`, com espaços à volta | 409 |
| `PATCH` do Minecraft, com o título `Tetris` | 409 |
| `PATCH` do Tetris, com o título `Tetris` e 2 jogadores | 200 |
| `PATCH` do Tetris, com o `_id` em maiúsculas e o título `Tetris` | 200 |
| `POST` do Fall Guys | 201 |

Os pedidos do exercício 7 e do exercício 8 têm de continuar a dar o mesmo.

### Desafio 2: a última cópia

Entre ler o jogo e alterá-lo passa um instante. Com `node pedidos.js desafio-2`, duas turmas pedem o Minecraft ao mesmo tempo, e as duas recebem 201. O MongoDB consegue verificar e alterar numa só operação. O `findOneAndUpdate` com o filtro `{ _id: id, disponivel: true }` só encontra o jogo se ele ainda estiver disponível. O operador `$inc`, de incrementar, aumenta um número sem o ler primeiro: `{ $inc: { requisicoes: 1 } }`.

Usa os dois para que uma turma receba 201 e a outra 409. Os pedidos do exercício 12 têm de continuar a dar o mesmo, também o do Rocket League por 20 dias, que não pode mudar nada na base.

<details>
<summary>Pista</summary>

A alteração pode ter campos simples e um operador no mesmo objeto. E o `experimentar-schema.js` mostra como se verificam as regras de um documento sem o escrever na base.

</details>

## Critérios de conclusão

- Os exercícios 1, 2 e 3 e as perguntas do 5 e do 10 estão respondidos no `respostas-05.md`, com o porquê.
- O `experimentar-campos.js` e o `experimentar-schema.js` dão, em cada linha, o que o contrato pede.
- Os pedidos dos exercícios 4, 7, 8, 9, 12 e 13 dão o que dizem as tabelas.
- O script do exercício 10 mostra antes de apagar, e só apaga com o `--apagar`.
- O `exercicio-11.js` dá os sete resultados certos e acaba com as três linhas sobre um erro.
- Entregas a pasta, sem a `node_modules`.

![Rodapé](../../imagens/rodape.png)
