![Cabeçalho](../../imagens/cabecalho.png)

# Ficha de exercícios: Modelo documental e primeiras consultas no Atlas

Fazes consultas aos jogos do torneio de futsal da escola, no Atlas, e desenhas os documentos da aplicação do torneio. Os exercícios 1 a 16 são obrigatórios, por esta ordem, e os dois desafios são para quem quiser ir mais longe. Trabalhas no teu cluster, e as respostas, com as consultas que deram o resultado certo, ficam num `respostas-02.md`, na tua pasta de trabalho de Linguagens de Programação. Para rever: o [guia do tema](../02-modelo-documental-e-consultas-no-atlas.md) e o [laboratório](../laboratorios/02-modelo-documental-e-consultas-no-atlas-laboratorio.md).

## O cenário

Todos os anos a escola organiza um torneio de futsal entre turmas. Cada turma inscreve uma equipa, com o nome da turma, a cor da camisola e entre 5 e 10 jogadores. Cada jogador tem nome, número da camisola e posição. Os jogos disputam-se por jornadas, e em cada jornada todas as equipas jogam uma vez. Cada jogo tem uma data, uma equipa da casa, uma equipa de fora, o resultado e a lista dos golos, com quem marcou e em que minuto. A escola tem dois recintos, o pavilhão, que é coberto, e o campo exterior, que não é.

A comissão do torneio quer uma aplicação que responda a estas perguntas:

1. Que jogadores tem uma equipa, e com que números de camisola?
2. Que jogos houve numa jornada, e com que resultados?
3. Que jogos teve uma dada equipa?
4. Quem são os melhores marcadores do torneio?
5. Em que recinto se joga cada jogo, e esse recinto é coberto?

## As consultas

No teu cluster, cria uma base de dados `torneio` com uma coleção `jogos`, como criaste a base `parque` no laboratório. Insere estes nove documentos:

```js
[
  { jornada: 1, casa: "10.º A", fora: "12.º B", golosCasa: 3, golosFora: 1, recinto: { nome: "Pavilhão", coberto: true } },
  { jornada: 1, casa: "11.º A", fora: "10.º B", golosCasa: 2, golosFora: 2, recinto: { nome: "Campo exterior", coberto: false } },
  { jornada: 1, casa: "12.º A", fora: "11.º B", golosCasa: 0, golosFora: 4, recinto: { nome: "Pavilhão", coberto: true } },
  { jornada: 2, casa: "12.º B", fora: "11.º A", golosCasa: 1, golosFora: 5, recinto: { nome: "Campo exterior", coberto: false } },
  { jornada: 2, casa: "10.º B", fora: "12.º A", golosCasa: 5, golosFora: 2, recinto: { nome: "Pavilhão", coberto: true } },
  { jornada: 2, casa: "11.º B", fora: "10.º A", golosCasa: 1, golosFora: 1, recinto: { nome: "Campo exterior", coberto: false } },
  { jornada: 3, casa: "10.º A", fora: "11.º A", golosCasa: 2, golosFora: 0, recinto: { nome: "Pavilhão", coberto: true } },
  { jornada: 3, casa: "12.º A", fora: "12.º B", golosCasa: 3, golosFora: 3, recinto: { nome: "Campo exterior", coberto: false } },
  { jornada: 3, casa: "11.º B", fora: "10.º B", golosCasa: 4, golosFora: 2, recinto: { nome: "Pavilhão", coberto: true } }
]
```

Confirma que a coleção ficou com nove documentos. As equipas aparecem pelo nome da turma, como texto, e o recinto é um documento embutido. Faltam a data e a lista dos golos, de que estas consultas não precisam.

Cada exercício diz quantos jogos tem a resposta. Se o teu número for diferente, procura a causa antes de passares à frente. Os enganos mais comuns estão em [Uma consulta volta vazia, e não dá erro](../02-modelo-documental-e-consultas-no-atlas.md#uma-consulta-volta-vazia-e-não-dá-erro), no guia.

### Exercício 1: os jogos da jornada 2

Os jogos da jornada 2. São 3 jogos.

Rever: [Um filtro escolhe os documentos](../02-modelo-documental-e-consultas-no-atlas.md#um-filtro-escolhe-os-documentos).

### Exercício 2: três golos ou mais em casa

Os jogos em que a equipa da casa marcou 3 golos ou mais. São 4 jogos.

Rever: [Um operador compara um campo com um valor](../02-modelo-documental-e-consultas-no-atlas.md#um-operador-compara-um-campo-com-um-valor).

### Exercício 3: entre dois e quatro golos de fora

Os jogos em que a equipa de fora marcou entre 2 e 4 golos, com o 2 e o 4 incluídos. São 5 jogos, e um deles acabou 0-4.

Rever: [Um operador compara um campo com um valor](../02-modelo-documental-e-consultas-no-atlas.md#um-operador-compara-um-campo-com-um-valor) e [Todas as condições de um filtro têm de se cumprir](../02-modelo-documental-e-consultas-no-atlas.md#todas-as-condições-de-um-filtro-têm-de-se-cumprir).

### Exercício 4: os jogos do campo exterior

Os jogos que se disputaram no recinto com o nome `Campo exterior`. São 4 jogos.

Rever: [Um campo embutido escreve-se com um ponto](../02-modelo-documental-e-consultas-no-atlas.md#um-campo-embutido-escreve-se-com-um-ponto).

### Exercício 5: a jornada 1 num recinto coberto

Os jogos da jornada 1 que se disputaram num recinto coberto. São 2 jogos.

Rever: [Um campo embutido escreve-se com um ponto](../02-modelo-documental-e-consultas-no-atlas.md#um-campo-embutido-escreve-se-com-um-ponto) e [Todas as condições de um filtro têm de se cumprir](../02-modelo-documental-e-consultas-no-atlas.md#todas-as-condições-de-um-filtro-têm-de-se-cumprir).

### Exercício 6: a equipa da casa do 10.º ano

Os jogos em que a equipa da casa foi uma turma do 10.º ano. Escreve-o com um só operador. São 3 jogos, com 3, 5 e 2 golos da equipa da casa.

Rever: [Um operador compara um campo com um valor](../02-modelo-documental-e-consultas-no-atlas.md#um-operador-compara-um-campo-com-um-valor).

### Exercício 7: só as equipas e os golos

Os jogos da jornada 3, mostrando só as duas equipas e os golos de cada uma, sem o `_id`. São 3 jogos, cada um só com quatro campos.

Rever: [A projeção escolhe os campos](../02-modelo-documental-e-consultas-no-atlas.md#a-projeção-escolhe-os-campos).

### Exercício 8: os jogos com mais golos de fora

Os três jogos com mais golos da equipa de fora, por ordem, do que tem mais para o que tem menos. O primeiro tem 5 golos da equipa de fora, e o último tem 3.

Rever: [Ordenar e depois limitar](../02-modelo-documental-e-consultas-no-atlas.md#ordenar-e-depois-limitar).

### Exercício 9: o painel do campo exterior

Junto ao campo exterior há um painel com os dois jogos que lá se disputaram com mais golos da equipa da casa. O painel mostra só as duas equipas e os golos da casa, primeiro o jogo com mais. São 2 jogos, com 3 e 2 golos da casa, cada um só com três campos.

Rever: [Ordenar e depois limitar](../02-modelo-documental-e-consultas-no-atlas.md#ordenar-e-depois-limitar) e [A projeção escolhe os campos](../02-modelo-documental-e-consultas-no-atlas.md#a-projeção-escolhe-os-campos).

### Exercício 10: os jogos empatados

Os jogos que acabaram empatados. Se concluíres que não se consegue escrever na barra de consulta, explica porquê e encontra-os tu, nos nove documentos. São 3 jogos.

Rever: [Um operador compara um campo com um valor](../02-modelo-documental-e-consultas-no-atlas.md#um-operador-compara-um-campo-com-um-valor).

### Exercício 11: os jogos do 10.º A, em casa ou fora

Todos os jogos do 10.º A, tanto em casa como fora. Com os operadores do guia não consegues, nem mesmo com o que usaste no exercício 6. Explica porquê. O filtro escreve-se com o operador `$or`, que o guia não ensina. Aprendes a usá-lo na [página do operador `$or`](https://www.mongodb.com/docs/manual/reference/operator/query/or/), na documentação oficial da MongoDB, em inglês. São 3 jogos, dois em casa e um fora.

Rever: [Todas as condições de um filtro têm de se cumprir](../02-modelo-documental-e-consultas-no-atlas.md#todas-as-condições-de-um-filtro-têm-de-se-cumprir).

<details>
<summary>Pista</summary>

Não precisas de ler a página toda. Chegam a secção "Syntax" e o primeiro exemplo. Nos exemplos, o filtro é o primeiro documento dentro de `find()`.

</details>

### Exercício 12: encontra os erros

Um colega escreveu dois filtros. Nenhum dá erro, e nenhum responde à pergunta.

| Pergunta | O filtro do colega | O que devia dar |
| --- | --- | --- |
| Os jogos num recinto coberto | `{ recinto: { coberto: true } }` | 5 jogos |
| Os jogos em que a equipa da casa marcou entre 2 e 4 golos | `{ golosCasa: { $gte: 2 }, golosCasa: { $lte: 4 } }` | 5 jogos |

Executa cada um, vê que jogos vêm, se vierem, e corrige-o. Escolhe depois o que mais te custou, e escreve sobre ele três linhas: o que devia vir e o que veio; a causa; e o filtro, antes e depois.

Rever: [Um campo embutido escreve-se com um ponto](../02-modelo-documental-e-consultas-no-atlas.md#um-campo-embutido-escreve-se-com-um-ponto) e [Todas as condições de um filtro têm de se cumprir](../02-modelo-documental-e-consultas-no-atlas.md#todas-as-condições-de-um-filtro-têm-de-se-cumprir).

<details>
<summary>Pista</summary>

No primeiro filtro, compara o que está dentro de `recinto` com o que está dentro do `recinto` de um jogo. No segundo, lembra-te de que o filtro é um objeto de JavaScript. O que fica num objeto quando o mesmo nome aparece duas vezes?

</details>

## Modelar o torneio

### Exercício 13: ler um documento

Este é um documento da coleção `jogos`, tal como a aplicação o guardaria:

```js
{
  _id: ObjectId('66fc1a2b3c4d5e6f70810101'),
  jornada: 1,
  data: ISODate('2026-11-05T13:30:00Z'),
  casaId: ObjectId('66fc1a2b3c4d5e6f70810001'),
  foraId: ObjectId('66fc1a2b3c4d5e6f70810006'),
  golosCasa: 3,
  golosFora: 1,
  golos: [
    { jogadorId: ObjectId('66fc1a2b3c4d5e6f70810011'), minuto: 4 },
    { jogadorId: ObjectId('66fc1a2b3c4d5e6f70810012'), minuto: 11 },
    { jogadorId: ObjectId('66fc1a2b3c4d5e6f70810061'), minuto: 17 },
    { jogadorId: ObjectId('66fc1a2b3c4d5e6f70810011'), minuto: 25 }
  ]
}
```

Este documento segue um dos modelos possíveis. Não diz o recinto, e no exercício 14 decides como o guardas.

a) Que valor identifica este jogo? Quem terá criado esse valor, e em que momento?

b) Que campos são referências a outros documentos? Para que coleção aponta cada um?

c) O que está embutido neste documento? Usa as duas regras do guia para explicar porque faz sentido estar embutido e não noutra coleção.

d) O documento não diz de que equipa é o jogador que marcou ao minuto 17. Como é que a aplicação o descobre?

e) O resultado do jogo está guardado duas vezes: nos campos `golosCasa` e `golosFora`, e na lista `golos`. O que pode correr mal por estar guardado duas vezes?

Rever: [O campo `_id` e o ObjectId](../02-modelo-documental-e-consultas-no-atlas.md#o-campo-_id-e-o-objectid), [Seguir uma referência pede uma segunda consulta](../02-modelo-documental-e-consultas-no-atlas.md#seguir-uma-referência-pede-uma-segunda-consulta), [Duas perguntas decidem entre embutir e referenciar](../02-modelo-documental-e-consultas-no-atlas.md#duas-perguntas-decidem-entre-embutir-e-referenciar) e [Passo 5: os documentos de exemplo](../02-modelo-documental-e-consultas-no-atlas.md#passo-5-os-documentos-de-exemplo).

### Exercício 14: embutir ou referenciar no torneio

Para cada uma destas informações, decide se fica embutida ou numa coleção à parte, ligada por referência. Justifica cada decisão com as duas regras do guia e diz que ecrã da aplicação vai ler esses dados.

a) Os jogadores de uma equipa.

b) As duas equipas de um jogo.

c) Os golos de um jogo.

d) O recinto onde se joga cada jogo, com o nome e se é coberto. A escola tem só dois recintos, e eles não mudam.

Em algumas alíneas há mais do que uma resposta defensável. Nesses casos, o que conta é a justificação, e é bom que digas qual seria a alternativa e porque a puseste de lado.

Rever: [A informação relacionada embute-se ou referencia-se](../02-modelo-documental-e-consultas-no-atlas.md#a-informação-relacionada-embute-se-ou-referencia-se) e [Duas perguntas decidem entre embutir e referenciar](../02-modelo-documental-e-consultas-no-atlas.md#duas-perguntas-decidem-entre-embutir-e-referenciar).

<details>
<summary>Pista</summary>

Um golo tem de dizer que jogador o marcou. Na alínea a), pensa em como o faz se os jogadores ficarem embutidos na equipa.

</details>

### Exercício 15: guardar ou contar os golos de cada jogador

A pergunta 4, "quem são os melhores marcadores", pode ser respondida de duas maneiras:

- Opção A: não se guarda nenhum total. Sempre que for preciso, contam-se os golos de cada jogador em todos os documentos da coleção `jogos`.
- Opção B: cada jogador tem um campo `golosMarcados`, que se atualiza de cada vez que um jogo é registado.

a) Na opção B, o que tem a aplicação de fazer sempre que regista um jogo?

b) Na opção B, o que acontece se, dias depois, se descobrir que um golo foi atribuído ao jogador errado e alguém o corrigir no jogo?

c) No guia, as linhas de uma venda de bilhetes guardavam uma cópia do preço, e isso estava certo. O campo `golosMarcados` também é uma cópia de informação que já existe noutro sítio. Explica porque é que os dois casos não são iguais.

d) Qual das duas opções escolhias para este torneio, e porquê?

Rever: [Uma venda guarda uma cópia do preço, de propósito](../02-modelo-documental-e-consultas-no-atlas.md#uma-venda-guarda-uma-cópia-do-preço-de-propósito) e [Passo 5: os documentos de exemplo](../02-modelo-documental-e-consultas-no-atlas.md#passo-5-os-documentos-de-exemplo).

### Exercício 16: o teu modelo, com documentos

a) Faz uma tabela com duas colunas, como a do passo 5 do exemplo guiado do guia. Na primeira coluna estão as cinco perguntas da comissão. Na segunda, escreve onde está a resposta, no modelo que decidiste nos exercícios 14 e 15: em que coleção, e em que campo ou lista. Se uma pergunta não tiver resposta, o modelo está errado. Volta ao exercício 14 e corrige-o.

b) Escreve um documento de exemplo de cada coleção do teu modelo, com os nomes de campos que puseste na tabela. Nos valores de `_id` e das referências, podes escrever `ObjectId('...')`, com reticências, desde que se perceba que campo aponta para que documento.

Rever: [Um modelo desenha-se a partir das perguntas](../02-modelo-documental-e-consultas-no-atlas.md#um-modelo-desenha-se-a-partir-das-perguntas) e [Passo 5: os documentos de exemplo](../02-modelo-documental-e-consultas-no-atlas.md#passo-5-os-documentos-de-exemplo).

## Desafios

### Desafio 1: as perguntas de uma aplicação tua

Pensa numa aplicação que gostavas de fazer e que guarde dados, por exemplo a da tua PAP. Escreve cinco perguntas a que ela teria de responder, tal como quem a usa as faria, como as da comissão do torneio. Depois, para cada pergunta, escreve a informação de que precisa e em que coleção a guardavas. São os passos 1 a 3 do método do guia.

Rever: [Um modelo desenha-se a partir das perguntas](../02-modelo-documental-e-consultas-no-atlas.md#um-modelo-desenha-se-a-partir-das-perguntas).

### Desafio 2: a classificação do torneio

A comissão quer a classificação do torneio: cada vitória vale 3 pontos, cada empate vale 1 ponto e cada derrota vale 0. Com os nove jogos da coleção, calcula tu os pontos de cada uma das seis equipas e faz a tabela da classificação. Se duas equipas tiverem os mesmos pontos, ficam empatadas na tabela. A soma dos pontos das seis equipas dá 24. Explica também porque é que esta pergunta não se responde com uma consulta na barra do Atlas.

## Critérios de conclusão

- As consultas dos exercícios 1 a 9 e 11 dão o número de jogos que cada exercício diz, e estão no `respostas-02.md`.
- O exercício 10 tem os três empates e a explicação, e o 12, os dois filtros corrigidos e as três linhas.
- Os exercícios 13 e 15 têm todas as alíneas respondidas.
- Cada decisão do exercício 14 tem uma justificação escrita, com as regras do guia.
- O teu modelo responde às cinco perguntas da comissão, como mostra a tabela do exercício 16, e cada coleção tem o seu documento de exemplo.
- Entregas o `respostas-02.md`.

![Rodapé](../../imagens/rodape.png)
