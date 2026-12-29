![Cabeçalho](../../../imagens/cabecalho.png)

# Contrato da API do parque

Versão com dados temporários, do tema API Express e contratos. Todas as respostas, de sucesso e de erro, são JSON. Os pedidos e as respostas que aqui não estão não fazem parte da API.

## Formato dos erros

Todas as respostas de erro têm esta forma, com uma mensagem para quem usa a aplicação:

```json
{ "erro": "Não existe a atração 99" }
```

## A atração

Cada atração, nas respostas, tem esta forma:

```json
{ "id": 1, "nome": "Montanha-russa Vertigem", "categoria": "Radical", "fila": 30, "lugares": 24, "precoCentimos": 450 }
```

| Campo | Tipo | Significado |
| --- | --- | --- |
| `id` | inteiro | identificador da atração, 1 ou mais |
| `nome` | texto | nome da atração |
| `categoria` | texto | categoria, como `Radical`, `Calma` ou `Terror` |
| `fila` | inteiro | pessoas à espera |
| `lugares` | inteiro | quantas pessoas cabem em cada volta |
| `precoCentimos` | inteiro | preço de uma volta, em cêntimos: 450 são 4,50 € |

## GET /api/estado

Confirma que a API está ligada. Sem parâmetros.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | `{ "estado": "ok", "aplicacao": "API do parque" }` |

## GET /api/atracoes

Lista as atrações.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `categoria` | pesquisa | texto | não | qualquer; só aparecem as atrações dessa categoria |
| `filaMaxima` | pesquisa | inteiro | não | 0 ou mais; só aparecem as atrações com esse número de pessoas na fila, ou menos |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | os parâmetros são válidos | lista de atrações, possivelmente vazia |
| 400 | `filaMaxima` vem vazio (`?filaMaxima=`), não é um inteiro, ou é negativo | erro |

## GET /api/atracoes/filas-longas

Lista as atrações com a fila longa: mais gente à espera do que os lugares de uma volta. Sem parâmetros.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | lista de atrações, possivelmente vazia |

## GET /api/atracoes/:id

Mostra uma atração.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `id` | caminho | inteiro | sim | 1 ou mais |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | a atração existe | a atração |
| 400 | o `id` não é um inteiro positivo | erro |
| 404 | não existe nenhuma atração com esse `id` | erro |

## Qualquer outro pedido

| Código | Quando | Corpo |
| --- | --- | --- |
| 404 | não há nenhuma rota com esse método e esse caminho | `{ "erro": "Rota não encontrada" }` |

## Verificação

Cada linha deste contrato verifica-se com os pedidos da tabela do passo 7 do exemplo guiado do guia.

![Rodapé](../../../imagens/rodape.png)
