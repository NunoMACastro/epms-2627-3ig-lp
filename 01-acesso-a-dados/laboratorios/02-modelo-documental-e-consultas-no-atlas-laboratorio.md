![Cabeçalho](../../imagens/cabecalho.png)

# Laboratório: modelo documental e primeiras consultas no Atlas

## O que vais construir

Vais criar no MongoDB Atlas a base de dados de um parque de diversões, com nove atrações na coleção `atracoes` e um mecânico na coleção `mecanicos`. Uma das atrações aponta para esse mecânico. Pelo caminho, fazes sete consultas às atrações e respondes, com a tabela delas, a uma pergunta que a barra de consulta não faz. No fim, procuras as atrações de um mecânico.

```mermaid
flowchart LR
    subgraph B["base de dados parque, no teu cluster do Atlas"]
        A["coleção atracoes: as oito atrações e o Tornado"]
        M["coleção mecanicos: o Mecânico 1"]
    end
    A -. "mecanicoId do Tornado" .-> M
```

1. [Fase 1: No Atlas, cada aluno tem o seu cluster](#fase-1-no-atlas-cada-aluno-tem-o-seu-cluster)
2. [Fase 2: O MongoDB guarda a informação em documentos](#fase-2-o-mongodb-guarda-a-informação-em-documentos)
3. [Fase 3: Um filtro escolhe os documentos](#fase-3-um-filtro-escolhe-os-documentos)
4. [Fase 4: A projeção escolhe os campos](#fase-4-a-projeção-escolhe-os-campos)
5. [Fase 5: Ordenar e depois limitar](#fase-5-ordenar-e-depois-limitar)
6. [Fase 6: A pergunta que a barra de consulta não faz](#fase-6-a-pergunta-que-a-barra-de-consulta-não-faz)
7. [Fase 7: A informação relacionada embute-se ou referencia-se](#fase-7-a-informação-relacionada-embute-se-ou-referencia-se)

## O que precisas

- Um browser e internet, para usares o Atlas. Confirma que chegas a ele: abre `https://www.mongodb.com/cloud/atlas/register`, e deve aparecer a página de registo do Atlas.
- O teu email, para confirmares a conta do Atlas.

Se já fizeste parte deste laboratório numa aula anterior, retoma na fase em que paraste. A paragem de cada fase diz o que tem de estar a funcionar.

## Fase 1: No Atlas, cada aluno tem o seu cluster

Crias a tua conta no Atlas e, nela, o teu cluster, onde vão viver as tuas bases de dados. Depois proteges a entrada com um utilizador da base de dados e com a lista dos endereços de onde é permitido ligar. Rever: [No Atlas, cada aluno tem o seu cluster](../02-modelo-documental-e-consultas-no-atlas.md#no-atlas-cada-aluno-tem-o-seu-cluster).

1. Cria a conta, porque é nela que vão ficar o teu projeto e o teu cluster. Abre `https://www.mongodb.com/cloud/atlas/register`, cria a conta e confirma o endereço de email na mensagem que vais receber. Se o Atlas fizer perguntas de boas-vindas sobre o que vais construir, responde como quiseres, porque não mudam nada do que se segue.

   O que deves ver: a página inicial do Atlas, já com a tua conta. Se o email de confirmação não chegar, vê [Se alguma coisa falhar](#o-email-de-confirmação-da-conta-não-chega).

2. Se o Atlas te pedir para criar uma organização e um projeto, dá-lhes um nome que te identifique, por exemplo o teu primeiro nome seguido de `lp12`. Se o Atlas já os tiver criado por ti, usa esses.

3. Cria o cluster gratuito, onde vão viver as tuas bases de dados:

   1. No menu lateral, abre a visão geral do projeto, "Project Overview".
   2. Carrega em "Create" (criar), para criar um cluster.
   3. Escolhe o plano gratuito, identificado como "M0" ou "Free".
   4. Escolhe o fornecedor de nuvem, a empresa dona dos servidores (qualquer um serve), e uma região na Europa, para os servidores ficarem perto.
   5. Escreve o nome do cluster no campo "Name", só com letras, algarismos e hífenes, por exemplo `cluster-lp12`. O nome não se pode mudar depois.
   6. Carrega em "Create".

   O que deves ver: o assistente de segurança do Atlas, o "Security Quickstart", com os dois passos que fazes a seguir. O cluster fica pronto em poucos segundos.

4. Cria o utilizador da base de dados, o primeiro passo do assistente. É o nome e a palavra-passe com que um programa entra na base de dados, e não é a tua conta do Atlas. Neste laboratório chegas aos dados pela página do Atlas, sem ele, mas um programa que se ligue ao teu cluster vai precisar dele. Escreve um nome de utilizador em "Username". Em "Password", aceita a palavra-passe que o Atlas sugere ou escreve uma longa, só com letras e algarismos. Sinais como `@`, `:` ou `/` dão problemas quando um programa a usa. Depois carrega em "Create Database User" (criar utilizador da base de dados).

   Guarda a palavra-passe num sítio seguro, que só tu vês, como um gestor de palavras-passe, o programa que as guarda por ti. Nunca a escrevas no código, no caderno, num ficheiro partilhado ou publicado na internet, nem numa mensagem. Se a perderes, crias outra quando precisares dela, como em [A palavra-passe da base de dados ficou no sítio errado](#a-palavra-passe-da-base-de-dados-ficou-no-sítio-errado).

5. Diz ao Atlas de onde é permitido ligar, o segundo passo do assistente. Por omissão, o Atlas recusa todas as ligações, venham de onde vierem. Carrega em "Add My Current IP Address" (acrescentar o meu endereço IP atual), para autorizar o endereço de onde estás agora, o da rede da escola. O endereço IP é o número que identifica, na internet, a rede de onde te ligas. Depois carrega em "Finish and Close" (acabar e fechar) e em "Go to Overview" (ir para a visão geral).

   O que deves ver: o teu cluster na visão geral do projeto. A lista dos endereços autorizados fica na página "Database & Network Access", que abres na secção "Security" do menu lateral, em "IP Access List". Só os programas que se ligam ao cluster precisam dela: a página do Atlas, que usas neste laboratório, abre-se de qualquer rede, também em casa.

   O utilizador e a lista travam perigos diferentes. A palavra-passe trava quem não a sabe, e a lista trava quem a sabe mas está noutro sítio, por exemplo alguém que a viu num ficheiro publicado por engano. Por isso, não autorizes o acesso de qualquer endereço (`0.0.0.0/0`): era deixar o portão da escola aberto e confiar só na chave da sala.

6. Dá acesso ao professor, para ele poder ver os teus documentos e acompanhar o teu trabalho:

   1. No menu lateral, na secção "Security", abre "Project Identity & Access" (identidade e acesso ao projeto).
   2. No separador "Users" (utilizadores), carrega em "Invite to Project" (convidar para o projeto).
   3. Escreve o email que o professor indicar na aula e carrega em Enter.
   4. No menu dos papéis, escolhe "Project Data Access Read Only". Com o papel que o Atlas escolhe por omissão, o "Project Read Only", o professor via o projeto, mas não os teus documentos.
   5. Carrega em "Grant Access" (dar acesso).

   O que deves ver: o convite no separador "Users", como "Pending User", até o professor o aceitar.

### Paragem 1

Tens uma conta, um projeto e um cluster gratuito, com um utilizador da base de dados e a palavra-passe guardada num sítio seguro. O endereço da escola está autorizado, e o convite ao professor está enviado.

## Fase 2: O MongoDB guarda a informação em documentos

Crias a base de dados `parque`, com a coleção `atracoes`, e inseres nela oito documentos, um por atração. Cada documento escreve-se como um objeto de JavaScript, com campos em vez de propriedades. Rever: [O MongoDB guarda a informação em documentos](../02-modelo-documental-e-consultas-no-atlas.md#o-mongodb-guarda-a-informação-em-documentos) e [Uma coleção junta os documentos do mesmo tipo](../02-modelo-documental-e-consultas-no-atlas.md#uma-coleção-junta-os-documentos-do-mesmo-tipo).

1. Cria a base de dados e a primeira coleção, que o Atlas cria ao mesmo tempo. No menu lateral, na secção "Database", abre o "Data Explorer" (explorador de dados). Passa o rato por cima do nome do teu cluster e carrega no ícone que abre a janela "Create Database" (criar base de dados). Preenche os dois campos com os nomes escritos assim, em minúsculas, sem espaços nem acentos:

   - Database Name: `parque`
   - Collection Name: `atracoes`

   Carrega em "Create Database". O que deves ver: a base de dados `parque` e, dentro dela, a coleção `atracoes`, na lista do lado esquerdo.

2. Insere as oito atrações. Na lista do lado esquerdo, abre a coleção `atracoes`, carrega em "Add Data" (acrescentar dados) e escolhe "Insert Document" (inserir documento). A janela abre num modo que aceita a escrita do JavaScript: os nomes dos campos sem aspas e vários documentos de uma vez, dentro de um array. Apaga o que lá estiver e copia este array:

   ```js
   [
     { nome: "Montanha-russa Vertigem", categoria: "Radical", fila: 30, lugares: 24, precoCentimos: 450, localizacao: { zona: "A", numero: 1 } },
     { nome: "Carrossel", categoria: "Calma", fila: 12, lugares: 40, precoCentimos: 150, localizacao: { zona: "B", numero: 1 } },
     { nome: "Torre de queda", categoria: "Radical", fila: 0, lugares: 12, precoCentimos: 380, localizacao: { zona: "A", numero: 2 } },
     { nome: "Roda gigante", categoria: "Calma", fila: 4, lugares: 48, precoCentimos: 250, localizacao: { zona: "B", numero: 2 } },
     { nome: "Barco pirata", categoria: "Radical", fila: 18, lugares: 36, precoCentimos: 300, localizacao: { zona: "A", numero: 3 } },
     { nome: "Comboio panorâmico", categoria: "Calma", fila: 22, lugares: 20, precoCentimos: 200, localizacao: { zona: "B", numero: 3 } },
     { nome: "Casa assombrada", categoria: "Terror", fila: 9, lugares: 6, precoCentimos: 320, localizacao: { zona: "C", numero: 1 } },
     { nome: "Mina abandonada", categoria: "Terror", fila: 2, lugares: 8, precoCentimos: 280, localizacao: { zona: "C", numero: 2 } }
   ]
   ```

   O array tem oito documentos, um por atração, todos com os mesmos seis campos. A `fila` é o número de pessoas à espera, e os `lugares` são as que entram numa volta. O preço de uma volta está em cêntimos, e `450` quer dizer 4,50 €. A `localizacao` é um documento dentro da atração, com a zona do parque e o número no mapa. Nenhum documento tem `_id`.

   Antes de carregares em "Insert" (inserir), prevê: que campos vai ter cada atração depois de inserida? Depois carrega em "Insert", uma só vez.

   O que deves ver: as oito atrações na lista da coleção. Se a janela não inserir nada, confirma que copiaste o array todo, do `[` ao `]`.

3. Confirma o que o MongoDB fez: olha para um dos documentos da lista. O que deves ver: os seis campos que escreveste e mais um, o `_id`, com um valor como `ObjectId('...')`, com 24 carateres entre as aspas. Isto quer dizer que o MongoDB deu a cada documento um identificador do tipo ObjectId, porque cada documento de uma coleção tem de ter um `_id` diferente. Rever: [O campo `_id` e o ObjectId](../02-modelo-documental-e-consultas-no-atlas.md#o-campo-_id-e-o-objectid).

   Confirma também que a lista tem exatamente oito documentos, porque as consultas seguintes contam com oito. O que distingue dois documentos é o `_id`, e não o nome: carregar duas vezes em "Insert" dá dezasseis, cada um com o seu `_id`. Se for o teu caso, vê [Se alguma coisa falhar](#a-coleção-tem-dezasseis-documentos) antes de continuares.

### Paragem 2

A coleção `atracoes` da base `parque` tem oito documentos, e cada um tem um `_id` do tipo ObjectId, que não escreveste.

## Fase 3: Um filtro escolhe os documentos

Fazes as consultas 1 a 5, cada uma com um filtro, o documento que diz que atrações queres. A base de dados devolve só os documentos que cumprem o filtro, como o `filter` de um array. Rever: [Um filtro escolhe os documentos](../02-modelo-documental-e-consultas-no-atlas.md#um-filtro-escolhe-os-documentos).

1. Encontra a barra de consulta. Com a coleção `atracoes` aberta no Data Explorer, a barra fica por cima da lista dos documentos. Escreves o filtro no campo "Filter" (filtro) e carregas em "Find" (procurar) para executar. "Reset" (repor) limpa a consulta e volta a mostrar todos os documentos.

   Antes de executares cada consulta, prevês de cabeça que atrações ela devolve, e só depois comparas com o que o passo diz. Para preveres, usa esta tabela das oito atrações:

   | Atração | Categoria | Fila | Lugares | Preço (cêntimos) | Zona |
   | --- | --- | ---: | ---: | ---: | --- |
   | Montanha-russa Vertigem | Radical | 30 | 24 | 450 | A |
   | Carrossel | Calma | 12 | 40 | 150 | B |
   | Torre de queda | Radical | 0 | 12 | 380 | A |
   | Roda gigante | Calma | 4 | 48 | 250 | B |
   | Barco pirata | Radical | 18 | 36 | 300 | A |
   | Comboio panorâmico | Calma | 22 | 20 | 200 | B |
   | Casa assombrada | Terror | 9 | 6 | 320 | C |
   | Mina abandonada | Terror | 2 | 8 | 280 | C |

   Quando o resultado for diferente do que previste, procura a causa antes de avançares, com [Se alguma coisa falhar](#se-alguma-coisa-falhar).

2. Consulta 1, uma igualdade: as atrações de uma categoria. Escreve este filtro no campo "Filter" e carrega em "Find":

   ```js
   { categoria: "Radical" }
   ```

   O que deves ver: três documentos, a Montanha-russa Vertigem, a Torre de queda e o Barco pirata. O filtro pede os documentos cujo campo `categoria` é igual a `Radical`, escrito exatamente assim.

3. Provoca um engano de propósito: escreve `radical` com minúscula, e executa outra vez.

   ```js
   { categoria: "radical" }
   ```

   O que deves ver: nenhum documento, e nenhuma mensagem de erro. O texto `radical`, com minúscula, é outro texto, e nenhuma atração o tem. Não encontrar nada não é um erro: é uma resposta vazia. Quando uma consulta voltar vazia, vê [Se alguma coisa falhar](#uma-consulta-não-devolve-nada-e-não-dá-erro).

4. Consulta 2, um operador: as atrações com mais de 10 pessoas na fila. "Maior do que" pede um operador, uma palavra começada por `$`, escrita como um documento dentro do filtro. O `$gt` vem do inglês *greater than*, maior do que. Executa:

   ```js
   { fila: { $gt: 10 } }
   ```

   O que deves ver: quatro documentos, a Montanha-russa Vertigem (30), o Carrossel (12), o Barco pirata (18) e o Comboio panorâmico (22). Rever: [Um operador compara um campo com um valor](../02-modelo-documental-e-consultas-no-atlas.md#um-operador-compara-um-campo-com-um-valor).

5. Consulta 3, duas condições: as atrações calmas com mais de 10 pessoas na fila. Quando o filtro tem dois campos, um documento só aparece se cumprir os dois. Executa:

   ```js
   { categoria: "Calma", fila: { $gt: 10 } }
   ```

   O que deves ver: dois documentos, o Carrossel (12) e o Comboio panorâmico (22). A Roda gigante é calma, mas tem só 4 pessoas na fila, e por isso fica de fora. Se previste cinco atrações, leste o filtro como "ou": todas as calmas e mais todas as que têm mais de 10 pessoas. Rever: [Todas as condições de um filtro têm de se cumprir](../02-modelo-documental-e-consultas-no-atlas.md#todas-as-condições-de-um-filtro-têm-de-se-cumprir).

6. Consulta 4, um intervalo: as atrações que custam entre 2,00 € e 3,00 €, com as duas fronteiras incluídas. Em cêntimos, são 200 e 300. O `$gte` quer dizer maior ou igual, e o `$lte` menor ou igual, e os dois operadores no mesmo campo têm de se cumprir ao mesmo tempo. Executa:

   ```js
   { precoCentimos: { $gte: 200, $lte: 300 } }
   ```

   O que deves ver: quatro documentos, a Roda gigante (250), o Barco pirata (300), o Comboio panorâmico (200) e a Mina abandonada (280). Troca agora o `$gte` por `$gt` e o `$lte` por `$lt`, e executa outra vez. Ficam só a Roda gigante e a Mina abandonada. O Comboio e o Barco custam exatamente os valores da fronteira, e o `$gt` e o `$lt` deixam-nos de fora. A pergunta inclui as fronteiras, e por isso pede o `$gte` e o `$lte`.

7. Consulta 5, um campo de um documento embutido: as atrações da zona C. A zona está dentro da `localizacao`, o documento embutido de cada atração. Para lá chegar, juntas o nome dos dois campos com um ponto, e o nome fica entre aspas. Executa:

   ```js
   { "localizacao.zona": "C" }
   ```

   O que deves ver: dois documentos, a Casa assombrada e a Mina abandonada. Rever: [Um campo embutido escreve-se com um ponto](../02-modelo-documental-e-consultas-no-atlas.md#um-campo-embutido-escreve-se-com-um-ponto).

8. Provoca um engano de propósito, para o reconheceres quando te acontecer: tira as aspas e escreve `{ localizacao.zona: "C" }`. O que deves ver: a barra de consulta não aceita o filtro. O filtro escreve-se como um objeto de JavaScript, e aí um nome com um ponto no meio só é válido entre aspas.

9. Provoca outro engano: tira o nome do documento embutido e escreve `{ zona: "C" }`. O que deves ver: a lista vazia, sem erro. As atrações só têm a zona dentro da `localizacao`, e nenhuma tem um campo `zona` cá fora.

### Paragem 3

As consultas 1 a 5 devolveram, no teu cluster, as atrações que cada passo diz: três, quatro, duas, quatro e duas.

## Fase 4: A projeção escolhe os campos

Fazes a consulta 6, com o filtro da consulta 2 e uma projeção, que diz que campos aparecem em cada documento do resultado. Na projeção, `1` mostra um campo e `0` esconde-o. Rever: [A projeção escolhe os campos](../02-modelo-documental-e-consultas-no-atlas.md#a-projeção-escolhe-os-campos).

1. Mostra os outros campos da barra de consulta: carrega em "Options" (opções). O que deves ver: mais campos, entre eles "Project", para a projeção, "Sort", para a ordenação, e "Limit", para o limite. No Atlas, "Project" quer dizer duas coisas: no menu lateral é o projeto, e aqui é a projeção.

2. Consulta 6: escreve no filtro a condição da consulta 2, `{ fila: { $gt: 10 } }`. No campo "Project", escreve esta projeção, que mostra o nome e a fila e esconde o `_id`, que de outro modo aparecia:

   ```js
   { nome: 1, fila: 1, _id: 0 }
   ```

   Antes de executares, prevê: aparecem os mesmos documentos da consulta 2, ou outros?

   O que deves ver: os mesmos quatro documentos da consulta 2, cada um só com o nome e a fila, como `{ nome: "Carrossel", fila: 12 }`. A projeção mudou o que se vê de cada documento, e não que documentos aparecem, que é o trabalho do filtro.

3. Provoca um erro de propósito: muda a projeção para `{ nome: 1, fila: 0 }` e executa.

   O que deves ver: uma mensagem de erro, como `Cannot do exclusion on field fila in inclusion projection`. Quer dizer "não se pode esconder o campo fila numa projeção de campos a mostrar". Numa projeção, os campos levam todos `1` ou todos `0`, e só o `_id: 0` pode ir com os `1`.

4. Experimenta uma projeção só com `0`: escreve `{ localizacao: 0 }` e executa. O que deves ver: os mesmos quatro documentos, com todos os campos menos a localização, e com o `_id`. Com `0`, a projeção diz "mostra tudo menos estes". No fim, volta a pôr `{ nome: 1, fila: 1, _id: 0 }` e executa.

### Paragem 4

A consulta 6 mostra as quatro atrações com mais de 10 pessoas na fila, cada uma só com o nome e a fila.

## Fase 5: Ordenar e depois limitar

Fazes a consulta 7, que põe as atrações por ordem de preço e fica só com as três mais caras. A ordenação diz por que ordem aparecem os documentos, e o limite diz quantos aparecem, no máximo. Rever: [Ordenar e depois limitar](../02-modelo-documental-e-consultas-no-atlas.md#ordenar-e-depois-limitar).

1. Consulta 7: limpa a consulta com "Reset" e deixa o filtro em branco, que é o mesmo que `{}` e aceita todas as atrações ([o filtro vazio](../02-modelo-documental-e-consultas-no-atlas.md#um-filtro-escolhe-os-documentos)). No campo "Sort", escreve esta ordenação, em que `-1` quer dizer do maior para o menor:

   ```js
   { precoCentimos: -1 }
   ```

   No campo "Limit", escreve `3`. Prevê que atrações aparecem, e por que ordem. Depois executa.

   O que deves ver: a Montanha-russa Vertigem (450), a Torre de queda (380) e a Casa assombrada (320), por esta ordem. A ordenação pôs as oito da mais cara para a mais barata, e o limite ficou com as três primeiras.

2. Experimenta a ordem contrária: muda a ordenação para `{ precoCentimos: 1 }` e executa. O que deves ver: o Carrossel (150), o Comboio panorâmico (200) e a Roda gigante (250), as três mais baratas. Com `1`, a ordem é crescente, da mais barata para a mais cara.

3. Apaga a ordenação e deixa só o limite de 3. O que deves ver: três atrações que não foram escolhidas pelo preço, provavelmente as três primeiras que inseriste. Sem ordenação, o MongoDB não garante nenhuma ordem, e o limite fica com três quaisquer.

4. Junta as três partes: no filtro, `{ categoria: "Radical" }`; na ordenação, `{ precoCentimos: -1 }`; no limite, `2`. O que deves ver: a Montanha-russa Vertigem (450) e a Torre de queda (380). O filtro deixou as três radicais, a ordenação pô-las da mais cara para a mais barata, e o limite ficou com as duas primeiras.

### Paragem 5

A ordenação e o limite dão as atrações mais caras, da mais cara para a mais barata, com e sem um filtro.

## Fase 6: A pergunta que a barra de consulta não faz

Respondes com a tabela das atrações à pergunta "que atrações têm a fila longa?", que compara a `fila` de cada atração com os seus `lugares`. A barra de consulta do Atlas não compara dois campos do mesmo documento. Rever: [A pergunta que a barra de consulta não faz](../02-modelo-documental-e-consultas-no-atlas.md#a-pergunta-que-a-barra-de-consulta-não-faz).

1. Volta à tabela das oito atrações, no passo 1 da [fase 3](#fase-3-um-filtro-escolhe-os-documentos). Encontra as atrações em que a fila é maior do que os lugares: alguém tem de ficar para a volta seguinte.

   O que deves encontrar: três atrações com a fila longa. Compara, linha a linha, com esta tabela:

   | Atração | Fila | Lugares | Fila longa? |
   | --- | ---: | ---: | --- |
   | Montanha-russa Vertigem | 30 | 24 | Sim |
   | Carrossel | 12 | 40 | Não |
   | Torre de queda | 0 | 12 | Não |
   | Roda gigante | 4 | 48 | Não |
   | Barco pirata | 18 | 36 | Não |
   | Comboio panorâmico | 22 | 20 | Sim |
   | Casa assombrada | 9 | 6 | Sim |
   | Mina abandonada | 2 | 8 | Não |

2. Carrega em "Reset" e executa outra vez a consulta 2, `{ fila: { $gt: 10 } }`. Compara a tua lista com o resultado, nome a nome. A Montanha-russa Vertigem e o Comboio panorâmico estão nas duas. O Carrossel e o Barco pirata têm mais de 10 pessoas à espera, mas cabem todas na volta seguinte. A Casa assombrada só tem 9, e a fila é longa, porque lá entram 6 de cada vez.

   "Mais de 10 pessoas" usa um limite fixo, igual para todas. "Fila longa" usa o limite de cada atração, e é por isso que os lugares têm de estar guardados em cada uma. Rever: [Passo 2: a informação de que cada pergunta precisa](../02-modelo-documental-e-consultas-no-atlas.md#passo-2-a-informação-de-que-cada-pergunta-precisa).

3. Provoca um engano de propósito: escreve no filtro `{ fila: { $gt: "lugares" } }` e executa.

   O que deves ver: a consulta volta vazia, e não aparece erro nenhum. Este filtro não compara a fila com os lugares de cada atração. Compara-a com o texto `"lugares"`, e o MongoDB não compara números com texto.

### Paragem 6

Tens a lista das três atrações com a fila longa, e sabes porque é que não é a da consulta 2.

## Fase 7: A informação relacionada embute-se ou referencia-se

Guardas o mecânico num documento à parte, noutra coleção, e dás a uma atração nova uma referência para ele, um campo com o `_id` do mecânico. Depois segues a referência, e vês o que o MongoDB faz com uma que não leva a lado nenhum. Rever: [A informação relacionada embute-se ou referencia-se](../02-modelo-documental-e-consultas-no-atlas.md#a-informação-relacionada-embute-se-ou-referencia-se).

1. Cria a segunda coleção, `mecanicos`, na base `parque`. No Data Explorer, passa o rato sobre o nome da base de dados e carrega no ícone que abre a janela "Create Collection" (criar coleção). Escreve `mecanicos` e carrega em "Create Collection". O que deves ver: as duas coleções, `atracoes` e `mecanicos`, dentro da base `parque`.

2. Na coleção `mecanicos`, insere este documento, sem `_id`, com "Add Data" e "Insert Document", como na fase 2:

   ```js
   { nome: "Mecânico 1", canalRadio: 3 }
   ```

   O que deves ver: o mecânico na lista da coleção, com o `_id` que o MongoDB lhe deu.

3. Copia o valor do `_id` do mecânico: só os 24 carateres entre as aspas, sem a palavra `ObjectId` e sem os parênteses. É este valor que a atração vai guardar.

4. Volta à coleção `atracoes` e carrega em "Reset", para a lista mostrar todos os documentos. Depois insere mais uma atração, já com a referência ao mecânico. Substitui `COLA_AQUI_O_ID` pelos 24 carateres que copiaste, mantendo as aspas:

   ```js
   { nome: "Tornado", categoria: "Radical", fila: 0, lugares: 16, precoCentimos: 350, localizacao: { zona: "A", numero: 4 }, mecanicoId: ObjectId('COLA_AQUI_O_ID') }
   ```

   O valor do `mecanicoId` escreve-se com `ObjectId(...)`, para ficar guardado com o mesmo tipo do `_id` do mecânico. Só entre aspas, ficava guardado como texto, e nunca seria igual ao `_id` do mecânico. Rever: [Um documento guarda tipos que o JSON não tem](../02-modelo-documental-e-consultas-no-atlas.md#um-documento-guarda-tipos-que-o-json-não-tem) e [Seguir uma referência pede uma segunda consulta](../02-modelo-documental-e-consultas-no-atlas.md#seguir-uma-referência-pede-uma-segunda-consulta).

   A localização vai dentro da atração: lê-se sempre com ela, é só uma e não cresce. O mecânico fica noutra coleção, porque trata de muitas atrações e o canal dele muda sem que elas mudem. Guardado num só documento, muda-se uma vez. Em troca, para mostrar o mecânico com a atração são precisas duas consultas. Rever: [Duas perguntas decidem entre embutir e referenciar](../02-modelo-documental-e-consultas-no-atlas.md#duas-perguntas-decidem-entre-embutir-e-referenciar).

   O que deves ver: o documento aceite, e a coleção com nove atrações. Se o Atlas não aceitar o documento, vê [Se alguma coisa falhar](#o-atlas-não-aceita-a-atração-com-o-mecanicoid).

5. Encontra as atrações deste mecânico, a partir do `_id` dele. Na coleção `atracoes`, executa este filtro, com os mesmos 24 carateres no lugar de `COLA_AQUI_O_ID`:

   ```js
   { mecanicoId: ObjectId('COLA_AQUI_O_ID') }
   ```

   O que deves ver: só o Tornado. As outras oito atrações não têm o campo `mecanicoId`, e um documento sem o campo não cumpre uma condição sobre ele. Se a lista vier vazia, vê [Se alguma coisa falhar](#a-consulta-pelo-mecanicoid-não-devolve-nada).

6. Experimenta uma referência que não leva a lado nenhum. Antes de inserires, prevê: o MongoDB aceita uma atração com uma referência a um mecânico que não existe? Carrega em "Reset", para a lista mostrar o que vais inserir, e insere esta atração na coleção `atracoes`:

   ```js
   { nome: "Atração de teste", categoria: "Radical", fila: 0, lugares: 1, precoCentimos: 100, localizacao: { zona: "A", numero: 5 }, mecanicoId: ObjectId('000000000000000000000000') }
   ```

   O que deves ver: o documento aceite, sem nenhum aviso, embora nenhum mecânico tenha aquele `_id`. A base de dados guarda a referência, mas não confirma que ela leva a algum lado: numa aplicação, quem o confirma é o código. Rever: [O MongoDB não verifica as referências](../02-modelo-documental-e-consultas-no-atlas.md#o-mongodb-não-verifica-as-referências).

7. Apaga a "Atração de teste", que não é do parque: passa o rato sobre o documento, carrega no ícone de apagar e confirma. O que deves ver: a coleção `atracoes` com nove documentos, os oito do início e o Tornado.

### Paragem 7

A base `parque` tem nove atrações e um mecânico, e o Tornado aponta para o mecânico pelo `mecanicoId`.

## Se alguma coisa falhar

1. Estás na coleção certa? No Data Explorer, a lista do lado esquerdo mostra a base `parque` e, dentro dela, as coleções. A consulta corre sobre a coleção que tens aberta.
2. A coleção tem o número certo de documentos? São oito no fim da fase 2 e nove no fim da fase 7. Se tiver dez no fim da fase 7, falta apagar a "Atração de teste". Se tiver atrações repetidas, inseriste duas vezes: vê [A coleção tem dezasseis documentos](#a-coleção-tem-dezasseis-documentos).
3. Escreveste a consulta no campo certo e carregaste em "Find"? O filtro vai em "Filter", e a projeção, a ordenação e o limite vão nos campos de "Options". A lista mostra só os documentos que cumprem a consulta que está na barra, e "Reset" limpa tudo e volta a mostrar todos.
4. O resultado não é o que previste? Antes de mudares a consulta, abre um documento que devia aparecer e compara, campo a campo, o nome do campo, a escrita do valor e o tipo.
5. Um botão não tem o nome que o passo diz? O Atlas muda o aspeto das páginas de vez em quando. Procura o que tem a mesma função, porque os passos são os mesmos.

### A coleção tem dezasseis documentos

Carregaste duas vezes em "Insert", e cada atração ficou duas vezes. Apaga as cópias antes de fazeres as consultas, porque os resultados deste laboratório contam com oito atrações. Passa o rato sobre uma das cópias, carrega no ícone de apagar e confirma. Repete até ficar um documento de cada atração, oito no fim da fase 2, e confere-os com a tabela da [fase 3](#fase-3-um-filtro-escolhe-os-documentos).

### Uma consulta não devolve nada, e não dá erro

Quase sempre é uma destas causas:

- um nome de campo mal escrito, como `categria`;
- uma maiúscula diferente no valor, como `"radical"`;
- um campo embutido sem o caminho, como `{ zona: "C" }`;
- um número entre aspas no filtro, como `{ fila: { $gt: "10" } }`;
- um operador sem o `$`, como `{ fila: { gt: 10 } }`, que procura uma fila que seja o próprio documento `{ gt: 10 }`.

Abre um documento que devia aparecer e compara-o com o filtro: o nome de cada campo, a escrita de cada valor e o seu tipo. Rever: [Uma consulta volta vazia, e não dá erro](../02-modelo-documental-e-consultas-no-atlas.md#uma-consulta-volta-vazia-e-não-dá-erro).

### O email de confirmação da conta não chega

Procura na pasta de spam. Enquanto esperas, acompanha as fases 3 a 6 no ecrã de um colega e faz as tuas previsões. Faz as consultas no teu cluster quando a conta estiver confirmada.

### O professor vê o teu projeto, mas não os teus documentos

O convite foi feito com o papel por omissão, "Project Read Only", que não deixa abrir o Data Explorer. Em "Project Identity & Access", no separador "Users", muda o papel do professor para "Project Data Access Read Only".

### O Atlas não aceita a atração com o mecanicoId

O valor dentro de `ObjectId('...')` tem de ter exatamente 24 carateres, só com algarismos e as letras de `a` a `f`. O engano mais comum é deixar `COLA_AQUI_O_ID` no lugar do valor. Os outros são colar o valor com a palavra `ObjectId` e os parênteses, e ficar com `ObjectId('ObjectId(...)')`, ou copiar menos de 24 carateres. Compara, caráter a caráter, com o `_id` do mecânico.

### A consulta pelo mecanicoId não devolve nada

Abre o Tornado: o `mecanicoId` tem de aparecer como `ObjectId('...')`, com os mesmos 24 carateres do `_id` do mecânico. No filtro, o valor também leva `ObjectId(...)`. Escrito só entre aspas, como em `{ mecanicoId: "66fb..." }`, o filtro procura um texto, e valores de tipos diferentes nunca são iguais.

### A lista de endereços autorizados aceita qualquer endereço

Se na lista aparece `0.0.0.0/0`, qualquer computador na internet pode tentar entrar, e só a palavra-passe o trava. Abre a página "Database & Network Access", na secção "Security" do menu lateral, e vai a "IP Access List". Carrega em "Delete" nessa entrada e outra vez em "Delete", para confirmar. Deixa só os endereços das redes de onde trabalhas, como o da escola.

### A palavra-passe da base de dados ficou no sítio errado

Quem tiver essa palavra-passe e um endereço autorizado entra na tua base de dados. Nunca a escrevas no código, num ficheiro do projeto, no caderno ou numa mensagem. Se isso aconteceu, muda-a. Na página "Database & Network Access", no separador "Database Users", carrega em "Edit" no teu utilizador, escreve uma palavra-passe nova e carrega em "Update User".

## Desafios

Estes desafios usam as nove atrações do fim da fase 7. Em cada um, prevê o resultado antes de executares a consulta.

1. As atrações radicais ou de terror com menos de 10 pessoas na fila. Pista: o operador `$in` recebe uma lista de valores, escrita entre parênteses retos, e o documento fica no resultado se o campo for igual a qualquer um deles.
2. Só o nome e o preço das atrações radicais, da mais barata para a mais cara.
3. O Tornado com o canal de rádio do mecânico. Escreve as duas consultas que a aplicação faria, uma em cada coleção. Pista: a primeira lê a atração; a segunda usa o que encontraste nela.

## Antes de terminares

- [ ] A tua base `parque` tem nove atrações na coleção `atracoes` e um mecânico na coleção `mecanicos`.
- [ ] O convite ao professor está enviado, com o papel "Project Data Access Read Only".
- [ ] A palavra-passe do utilizador da base de dados está guardada num sítio seguro, fora do código e do caderno.
- [ ] Cada uma das sete consultas devolveu, com as oito atrações do início, as atrações que o passo diz, e sabes que três têm a fila longa.
- [ ] Para cada resultado diferente do previsto, encontraste a causa, como um campo mal escrito, uma maiúscula, um operador trocado ou a falta do `$`.
- [ ] Consegues explicar, por palavras tuas, porque é que a localização ficou embutida na atração e o mecânico ficou numa coleção à parte.

![Rodapé](../../imagens/rodape.png)
