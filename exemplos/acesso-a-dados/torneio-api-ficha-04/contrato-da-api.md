![Cabeçalho](../../../imagens/cabecalho.png)

# Contrato da API do torneio

Por acabar: faltam pedidos, um filtro e a forma de uma equipa. Todas as respostas, de sucesso e de erro, são JSON.

## Formato dos erros

```json
{ "erro": "Não existe o jogo 99" }
```

## O jogo

```json
{ "id": 1, "jornada": 1, "casa": 1, "fora": 2, "golosCasa": 3, "golosFora": 1 }
```

O `casa` e o `fora` são os `id` das duas equipas.

## GET /api/estado

Confirma que a API está ligada. Sem parâmetros.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | `{ "estado": "ok", "aplicacao": "API do torneio de futsal" }` |

## GET /api/equipas

Lista as equipas. Sem parâmetros.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | lista de equipas |

## GET /api/equipas/cores

Lista as cores das camisolas, pela ordem das equipas. Sem parâmetros.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | lista de textos, como `["azul", "vermelho"]` |

## GET /api/jogos

Lista os jogos.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `jornada` | pesquisa | inteiro | não | 1 ou mais; só aparecem os jogos dessa jornada |
| `golos` | pesquisa | inteiro | não | 0 ou mais; só aparecem os jogos com esse número de golos, ou mais, somando os das duas equipas |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | os parâmetros são válidos | lista de jogos, possivelmente vazia |
| 400 | um parâmetro vem vazio, não é um inteiro, ou é menor do que o mínimo | erro |

## GET /api/jogos/empates

Lista os jogos que acabaram empatados. Sem parâmetros.

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | sempre | lista de jogos, possivelmente vazia |

## GET /api/jogos/:id

Mostra um jogo.

| Parâmetro | Onde | Tipo | Obrigatório | Valores válidos |
| --- | --- | --- | --- | --- |
| `id` | caminho | inteiro | sim | 1 ou mais |

| Código | Quando | Corpo |
| --- | --- | --- |
| 200 | o jogo existe | o jogo |
| 400 | o `id` não é um inteiro positivo | erro |
| 404 | não existe nenhum jogo com esse `id` | erro |

## Qualquer outro pedido

| Código | Quando | Corpo |
| --- | --- | --- |
| 404 | não há nenhuma rota com esse método e esse caminho | `{ "erro": "Rota não encontrada" }` |

![Rodapé](../../../imagens/rodape.png)
