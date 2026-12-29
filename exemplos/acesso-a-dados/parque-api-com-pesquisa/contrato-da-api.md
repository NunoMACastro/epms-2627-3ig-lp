![Cabeçalho](../../../imagens/cabecalho.png)

# Contrato da API do parque

Versão do tema Queries e paginação. A API cria, lê, altera e apaga as atrações da base de teste, e a lista das atrações chega uma página de cada vez. Todas as respostas, de sucesso e de erro, são JSON, menos a de uma atração apagada, que não tem corpo. Os pedidos e as respostas que aqui não estão não fazem parte da API.

## Formato dos erros

Todas as respostas de erro têm esta forma, com uma mensagem para quem usa a aplicação:

```json
{ "erro": "Não existe a atração 000000000000000000000000" }
```

Qualquer pedido pode responder 500, com `{ "erro": "Erro interno do servidor" }`, quando a falha é do servidor, e não de quem pediu.

## A atração

Cada atração, nas respostas, tem esta forma:

```json
{ "_id": "6ae50cc456457b28519e9054", "nome": "Montanha-russa Vertigem", "categoria": "Radical", "fila": 30, "lugares": 24, "precoCentimos": 450, "__v": 0 }
```

| Campo | Tipo | Significado e regras |
| --- | --- | --- |
| `_id` | texto | identificador que o MongoDB deu à atração: 24 carateres, de 0 a 9 e de a a f |
| `nome` | texto | nome da atração; obrigatório; até 60 carateres, sem os espaços do início e do fim |
| `categoria` | texto | `Radical`, `Calma` ou `Terror`; obrigatório |
| `fila` | inteiro | pessoas à espera; obrigatório; 0 ou mais |
| `lugares` | inteiro | quantas pessoas cabem em cada volta; obrigatório; 1 ou mais |
| `precoCentimos` | inteiro | preço de uma volta, em cêntimos, em que 450 são 4,50 €; obrigatório; 1 ou mais |
| `__v` | inteiro | número de versão que o Mongoose acrescenta; não se envia |

## GET /api/estado

Confirma que a API está ligada. Sem parâmetros.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | `{ "estado": "ok", "aplicacao": "API do parque" }` |

## GET /api/atracoes

Lista as atrações, uma página de cada vez, ordenadas por categoria. As atrações da mesma categoria vêm pela ordem do `_id`.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `categoria` | pesquisa | texto | não | `Radical`, `Calma` ou `Terror`, uma só vez; só aparecem as atrações dessa categoria |
| `filaMaxima` | pesquisa | inteiro | não | 0 ou mais; só aparecem as atrações com esse número de pessoas na fila, ou menos |
| `semFila` | pesquisa | booleano | não | `true`, só as atrações com a fila vazia, ou `false`, só as que têm gente na fila |
| `pagina` | pesquisa | inteiro | não | 1 ou mais; sem ele, 1 |
| `limite` | pesquisa | inteiro | não | de 1 a 20; sem ele, 4 |

Os outros parâmetros são ignorados. A resposta é uma página:

```json
{ "pagina": 1, "limite": 4, "total": 1, "totalPaginas": 1, "atracoes": [{ "_id": "6ae50cc456457b28519e9056", "nome": "Torre de queda", "categoria": "Radical", "fila": 0 }] }
```

| Campo | Tipo | Significado |
| --- | --- | --- |
| `pagina` | inteiro | a página pedida |
| `limite` | inteiro | o máximo de atrações por página |
| `total` | inteiro | quantas atrações cumprem os filtros, contando todas as páginas |
| `totalPaginas` | inteiro | quantas páginas há; 0 quando nenhuma atração cumpre os filtros |
| `atracoes` | lista | as atrações da página, cada uma só com o `_id`, o `nome`, a `categoria` e a `fila`; vazia depois da última página |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | os parâmetros são válidos, mesmo que nenhuma atração os cumpra | a página |
| 400 | um parâmetro vem com um valor que não é válido, ou repetido | erro |

## GET /api/atracoes/filas-longas

Lista as atrações com a fila longa: mais gente à espera do que os lugares de uma volta. Sem parâmetros.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | lista de atrações, possivelmente vazia |

## GET /api/atracoes/:id

Mostra uma atração.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `id` | caminho | texto | sim | 24 carateres, de 0 a 9 e de a a f |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | a atração existe | a atração |
| 400 | o `id` não tem a forma de um ObjectId | erro |
| 404 | não existe nenhuma atração com esse `_id` | erro |

## POST /api/atracoes

Cria uma atração. O corpo, em JSON, traz os cinco campos da atração, e só esses: `nome`, `categoria`, `fila`, `lugares` e `precoCentimos`, com os tipos e as regras da tabela da atração.

| Código | Quando | Corpo |
| --- | --- | --- |
| 201 | a atração foi criada | a atração criada, com o `_id` |
| 400 | o corpo não é JSON, traz um campo que não é aceite ou com o tipo errado, falta um campo ou um valor não cumpre as regras | erro |

## PATCH /api/atracoes/:id

Altera os campos que vierem no corpo, e deixa os outros como estão. O corpo, em JSON, traz um ou mais dos cinco campos da atração, com os tipos e as regras da tabela da atração.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | a atração foi alterada | a atração depois da alteração |
| 400 | o `id` não tem a forma de um ObjectId, o corpo não traz nenhum campo, ou traz um campo que não é aceite, com o tipo errado ou que não cumpre as regras | erro |
| 404 | não existe nenhuma atração com esse `_id` | erro |

## DELETE /api/atracoes/:id

Apaga uma atração. Uma atração só se apaga quando a fila está vazia.

| Código | Quando | Corpo |
| --- | --- | --- |
| 204 | a atração foi apagada | sem corpo |
| 400 | o `id` não tem a forma de um ObjectId | erro |
| 404 | não existe nenhuma atração com esse `_id` | erro |
| 409 | a atração ainda tem gente na fila | erro |

## Qualquer outro pedido

| Código | Quando | Corpo |
| --- | --- | --- |
| 404 | não há nenhuma rota com esse método e esse caminho | `{ "erro": "Rota não encontrada" }` |

![Rodapé](../../../imagens/rodape.png)
