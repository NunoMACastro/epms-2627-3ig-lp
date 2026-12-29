![Cabeçalho](../../imagens/cabecalho.png)

# Ficha de exercícios: Arquitetura e setup Node

Decides onde fica cada parte da aplicação do torneio de futsal da escola, e preparas o projeto da API, com os scripts, a configuração e o Git. Os doze exercícios são obrigatórios e fazem-se por ordem; os dois desafios, no fim, são opcionais. Trabalhas numa cópia da pasta [torneio-api-ficha-03](../../exemplos/acesso-a-dados/torneio-api-ficha-03/README.md), dos exemplos, instalada como diz o README dela, e as respostas escritas ficam num `respostas-03.md`, lá dentro. Para rever: o [guia do tema](../03-arquitetura-e-setup-node.md) e o [laboratório](../laboratorios/03-arquitetura-e-setup-node-laboratorio.md).

## O cenário

A aplicação do torneio, que modelaste na ficha do tema anterior, tem as três partes do guia:

- uma interface em React, onde os alunos veem os jogos e a classificação;
- uma API em Node e Express, a `torneio-api`;
- uma base de dados no MongoDB Atlas, com as coleções `equipas` e `jogos`.

Um colega começou a API com o mínimo, como os primeiros servidores de Sistemas de Informação. Arranca com `node src/server.js`, na porta 3003, e só tem a rota de estado. Ainda não fala com o Atlas.

## As partes e as camadas

### Exercício 1: onde corre e o que viaja

a) Para cada item, indica onde corre ou onde fica: no browser (React), na API ou no MongoDB Atlas.

| Item | Onde |
| --- | --- |
| O componente que desenha a tabela da classificação | |
| A função que calcula os pontos de uma equipa a partir dos resultados | |
| A consulta que procura os jogos do 10.º DS na coleção `jogos`: onde é escrita, e onde é executada | |
| A cadeia de ligação `mongodb+srv://...` | |
| O `fetch("/api/classificacao")` | |

b) O que viaja entre o React e a API quando a classificação é pedida? E em que formato?

Rever: [A tua aplicação tem três partes](../03-arquitetura-e-setup-node.md#a-tua-aplicação-tem-três-partes), [O segredo fica só no servidor](../03-arquitetura-e-setup-node.md#o-segredo-fica-só-no-servidor) e [As regras ficam no servidor, para todos os clientes](../03-arquitetura-e-setup-node.md#as-regras-ficam-no-servidor-para-todos-os-clientes).

### Exercício 2: que camada

Para cada responsabilidade da `torneio-api`, indica a camada: rotas, controller, service ou repository.

1. Dizer que `GET /api/equipas/:id` vai para a função `mostrarEquipa`.
2. Ler o número da jornada dos parâmetros de pesquisa, em `?jornada=3`, e convertê-lo de texto para número.
3. Uma equipa não pode jogar contra si própria.
4. Executar `find` na coleção `jogos`.
5. Responder 404 quando a equipa pedida não existe.
6. Somar 3 pontos por vitória e 1 por empate.

Escolhe uma das responsabilidades que puseste no service e explica porque não pode ficar no React.

Rever: [O servidor divide-se em quatro camadas](../03-arquitetura-e-setup-node.md#o-servidor-divide-se-em-quatro-camadas) e [As regras ficam no servidor, para todos os clientes](../03-arquitetura-e-setup-node.md#as-regras-ficam-no-servidor-para-todos-os-clientes).

<details>
<summary>Pista</summary>

Para cada responsabilidade, pergunta-te se é HTTP, uma regra do torneio ou a base de dados.

</details>

### Exercício 3: o caminho de um pedido

Imagina que a coleção `jogos` só tem quatro jogos, dois da jornada 1 e dois da jornada 2. O React pede `GET /api/jogos?jornada=2`.

Escreve uma tabela com o caminho do pedido dentro da API, da chegada às rotas até à resposta. Leva uma linha por cada vez que uma camada trabalha, com o que ela faz neste pedido, como na tabela do guia.

Rever: [Um pedido atravessa as camadas sempre pela mesma ordem](../03-arquitetura-e-setup-node.md#um-pedido-atravessa-as-camadas-sempre-pela-mesma-ordem).

## Preparar o projeto

### Exercício 4: os dois scripts

Acrescenta ao `package.json` da API os scripts `start` e `dev`, com os nomes e as opções do guia.

Com `npm start`, o terminal mostra `API do torneio em http://localhost:3003`, e guardar o `server.js` não a reinicia. Para-a com Ctrl+C. Com `npm run dev`, a API ainda não arranca, e a mensagem diz o que falta: é o exercício seguinte.

Rever: [Os scripts do package.json](../03-arquitetura-e-setup-node.md#os-scripts-do-packagejson).

### Exercício 5: a porta fora do código

A porta está escrita no `src/server.js`. Passa-a para a configuração: a API lê a variável `PORT` e, se ela não existir, usa a 3003. Cria o `.env` deste computador, com a porta 3033.

| O que fazes | A porta em que a API fica |
| --- | --- |
| `npm run dev` | 3033 |
| com ela ligada, mudas o `.env` para 3034 e guardas | 3034 |
| `npm start` | 3003 |

Confirma cada porta no browser, em `/api/estado`. No fim, repõe a 3033 no `.env`.

Rever: [A configuração fica fora do código](../03-arquitetura-e-setup-node.md#a-configuração-fica-fora-do-código) e [O ficheiro .env guarda a configuração deste computador](../03-arquitetura-e-setup-node.md#o-ficheiro-env-guarda-a-configuração-deste-computador).

### Exercício 6: o nome do torneio e o .env.example

O nome do torneio muda todos os anos. Passa-o também para a configuração, numa variável `NOME_TORNEIO`, com o valor `Torneio de Natal`. Decide o que faz a API quando a variável não existe.

| O que fazes | O que mostra `/api/estado` |
| --- | --- |
| `npm run dev` | `{"estado":"ok","torneio":"Torneio de Natal"}` |
| com ela ligada, mudas o nome no `.env` e guardas | o nome novo |
| com ela ligada, apagas a linha do nome no `.env` e guardas | o que decidiste |

Repõe a linha, e escreve no `respostas-03.md` o que decidiste e porquê.

Cria o `.env.example`, para quem receber o projeto. Leva a porta, o nome do torneio e a `MONGODB_URI`, de que a API vai precisar no tema 05. Cada variável tem um comentário a dizer para que serve.

Faria sentido escrever no código um valor por omissão para a `MONGODB_URI`, como para a porta? Responde também no `respostas-03.md`, com a razão.

Rever: [O .env.example diz que variáveis é preciso definir](../03-arquitetura-e-setup-node.md#o-envexample-diz-que-variáveis-é-preciso-definir) e [O segredo fica só no servidor](../03-arquitetura-e-setup-node.md#o-segredo-fica-só-no-servidor).

### Exercício 7: prever a porta

Para cada situação, prevê em que porta fica a API, ou o que acontece se ela não arrancar. Escreve as quatro previsões no `respostas-03.md`, com a razão de cada uma. Só depois experimentas, sempre com a API anterior parada.

| Situação | Porta, ou o que acontece |
| --- | --- |
| O `.env` tem `PORT=3033`, e corres `node src/server.js`, sem o npm | |
| O `.env` tem `PORT=3033`, e corres `node --env-file=.env src/server.js` | |
| O `.env` tem a linha `PORT=`, sem valor, e corres `npm run dev` | |
| Não há ficheiro `.env`, e corres `node --env-file=.env src/server.js` | |

Para a última, repõe `PORT=3033` e muda o nome do `.env` para `guardado.env` e, no fim, volta a chamar-lhe `.env`. Se alguma previsão falhar, corrige a razão.

Rever: [Os scripts do package.json](../03-arquitetura-e-setup-node.md#os-scripts-do-packagejson) e [A configuração fica fora do código](../03-arquitetura-e-setup-node.md#a-configuração-fica-fora-do-código).

## Guardar no Git

### Exercício 8: o primeiro commit

Guarda o projeto no Git, com um primeiro commit que não leve segredos nem ficheiros que se recriam. O nome e o email do Git configuram-se só para este projeto: `git config --local user.name` tem de mostrar o teu nome.

Antes do commit, `git status --short` mostra só isto:

```text
?? .env.example
?? .gitignore
?? README.md
?? exercicio-11/
?? exportar.js
?? package-lock.json
?? package.json
?? respostas-03.md
?? src/
```

Depois do commit, `git log --oneline` mostra um commit, com uma mensagem que diz o que lá está, e `git status` diz `nothing to commit`.

Rever: [O .gitignore deixa os segredos fora do Git](../03-arquitetura-e-setup-node.md#o-gitignore-deixa-os-segredos-fora-do-git) e [Um commit guarda uma fotografia do projeto](../03-arquitetura-e-setup-node.md#um-commit-guarda-uma-fotografia-do-projeto).

### Exercício 9: um programa que cria ficheiros

O `exportar.js` escreve os jogos do torneio num ficheiro que se abre numa folha de cálculo. Acrescenta ao `package.json` um script para ele, e corre-o com `npm run exportar`. O terminal mostra `Escritos 4 jogos em exportacoes/jogos.csv`.

Vê o que o `git status --short` mostra agora. Decide o que deve ir para o Git e o que não deve, e faz um segundo commit só com o que deve ir.

No fim, apaga a pasta `exportacoes`. O `git status` continua a dizer `nothing to commit`, e o `npm run exportar` volta a criá-la.

Rever: [Os scripts do package.json](../03-arquitetura-e-setup-node.md#os-scripts-do-packagejson) e [O .gitignore deixa os segredos fora do Git](../03-arquitetura-e-setup-node.md#o-gitignore-deixa-os-segredos-fora-do-git).

### Exercício 10: o projeto de outro colega

O projeto de outro colega tem estes ficheiros na raiz, e ainda nenhum commit:

```text
.env
.env.example
.gitignore
node_modules/
package.json
package-lock.json
src/
```

O `.gitignore` tem uma só linha: `node_modules/`. O colega fez o `.env.example` a partir do seu `.env`, e ficou assim:

```text
PORT=3000
MONGODB_URI=mongodb+srv://torneio:Futsal2026@cluster0.exemplo.mongodb.net/
```

a) O projeto tem dois problemas de segurança. Quais são?

b) Escreve, por ordem, o que falta fazer até ao primeiro commit.

Rever: [O .env.example diz que variáveis é preciso definir](../03-arquitetura-e-setup-node.md#o-envexample-diz-que-variáveis-é-preciso-definir) e [O .gitignore deixa os segredos fora do Git](../03-arquitetura-e-setup-node.md#o-gitignore-deixa-os-segredos-fora-do-git).

## Corrigir e juntar tudo

### Exercício 11: encontra os erros

A pasta `exercicio-11` tem outra API, a dos campos onde se joga. O `src/server.js` está certo, e o `package.json` tem três erros. Copia o `.env.example` dela para um `.env`, com um terminal dentro da pasta, e corrige os erros. Não precisas de `npm install`, porque o Node encontra o Express na pasta de cima.

No fim, e sem avisos no terminal, `npm start` mostra `API dos campos em http://localhost:3003`, e `npm run dev`, `API dos campos em http://localhost:3035`. Guarda as correções num terceiro commit.

Dois dos erros dão uma mensagem, e o outro não dá nenhuma. Sobre esse, escreve três linhas no `respostas-03.md`: o que devia aparecer e o que apareceu; a causa; e a linha que mudaste, antes e depois.

Rever: [Os scripts do package.json](../03-arquitetura-e-setup-node.md#os-scripts-do-packagejson) e [Passo 3: preparar a pasta](../03-arquitetura-e-setup-node.md#passo-3-preparar-a-pasta).

<details>
<summary>Pista</summary>

Corrige um erro de cada vez e volta a correr o mesmo comando. Uma mensagem só aparece depois de resolvida a anterior.

</details>

### Exercício 12: o diagrama de uma operação

Depois de um jogo, o professor de Educação Física regista o resultado. O React envia `POST /api/jogos/:id/resultado`, com o identificador do jogo no endereço e os golos de cada equipa no corpo do pedido.

O pedido do exercício 3 só lia dados. Este escreve, e tem regras próprias:

- os golos são números inteiros, zero ou mais;
- o jogo tem de existir;
- um jogo que já tem resultado não pode receber outro.

a) Desenha em papel as quatro camadas e o Atlas, como no guia, e escreve ao lado de cada camada o que faz neste pedido.

b) Para cada uma das três regras, diz em que camada é verificada e que código de estado a resposta deve ter quando a regra falha. Se não souberes o código exato, indica a família (2xx, 4xx ou 5xx) e explica.

Rever: [Passo 2: o diagrama de camadas](../03-arquitetura-e-setup-node.md#passo-2-o-diagrama-de-camadas). Os códigos de estado estão em [Os três códigos deste tema](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/03-http-rotas-e-middleware.md#os-três-códigos-deste-tema), no guia de Sistemas de Informação.

## Desafios

### Desafio 1: a configuração obrigatória

Quando a API falar com o Atlas, não pode arrancar sem a cadeia de ligação. Faz com que ela confirme, antes de abrir a porta, que a `MONGODB_URI` e o `NOME_TORNEIO` têm valor. Se faltar alguma, a API escreve no terminal o nome de todas as que faltam e termina, sem abrir a porta. Com as duas preenchidas, arranca como antes, e nunca escreve o valor da `MONGODB_URI`. O `npm start` também deixa de arrancar, porque não lê o `.env`.

Experimenta com `node --env-file=.env src/server.js`, porque o `--watch` fica à espera em vez de terminar. Os casos são quatro: sem nenhuma, só com uma, com a linha `MONGODB_URI=` sem valor e com as duas. Para a `MONGODB_URI`, serve um valor inventado, porque a API ainda não o usa. No fim, faz um commit.

Rever: a [fase 3 do laboratório](../laboratorios/03-arquitetura-e-setup-node-laboratorio.md#fase-3-a-api-responde-com-dados-e-não-com-páginas), em que o `server.js` do jogo termina quando não chega à base.

### Desafio 2: o projeto noutro computador

Quem receber o teu projeto só recebe o que está no Git. Dentro da pasta do projeto, `git clone . ../copia-do-torneio` faz ao lado dela uma cópia só com isso.

Põe a cópia a funcionar, só com o que lá está, e escreve no `respostas-03.md` os comandos de que precisaste, por ordem. Se tiveres de ir buscar alguma coisa à pasta original, falta-lhe qualquer coisa no Git: corrige-a no original, com um commit, e repete.

## Critérios de conclusão

- O `respostas-03.md` tem os exercícios 1, 2, 3, 7, 10 e 12 b), as duas respostas do 6 e as três linhas do 11.
- O `npm start` e o `npm run dev` arrancam a API na porta que a tabela do exercício 5 diz, antes do desafio 1.
- O `.env.example` tem as três variáveis, sem nenhum segredo.
- O `git log --oneline` mostra pelo menos três commits, e nenhum tem um `.env`, a `node_modules` nem a pasta `exportacoes`.
- O diagrama do exercício 12 tem as quatro camadas e o Atlas, com o que cada camada faz neste pedido.
- Entregas a pasta, sem a `node_modules` nem o `.env`, e o diagrama, em papel ou fotografado.

![Rodapé](../../imagens/rodape.png)
