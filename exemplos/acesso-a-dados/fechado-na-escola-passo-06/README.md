![Cabeçalho](../../../imagens/cabecalho.png)

# Fechado na escola, no fim do passo 6

Este é o jogo Fechado na escola como fica no fim do passo 6, o [laboratório do tema 06 Queries e paginação](../../../01-acesso-a-dados/laboratorios/06-queries-e-paginacao-laboratorio.md). A lista das cenas da API chega uma página de cada vez, com os filtros `final` e `destino`. Cada cena traz só o código, o título e o final, e a ordem tem desempate. O código das cenas tem um índice único na base. É usado no tema [06 Queries e paginação](../../../01-acesso-a-dados/06-queries-e-paginacao.md).

Parte do [passo 5](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/exemplos/aplicacoes-em-browser/fechado-na-escola-passo-05/README.md), feito em Sistemas de Informação, e é o ponto de partida do [passo 7](https://github.com/NunoMACastro/epms-2627-3ig-si/blob/main/01-aplicacoes-em-browser/laboratorios/06-cookies-e-sessoes-laboratorio.md), em Sistemas de Informação. Se faltaste ao passo 6, ou se o teu projeto não arranca, copia esta pasta e continua daqui.

## O que está nesta pasta

- `contrato-da-api.md`: o contrato, com os parâmetros da lista das cenas e a forma de uma página.
- `src/controllers/cenas.controller.js`: lê os parâmetros da lista, cada um no seu tipo e dentro dos seus limites, chama o service e escolhe a resposta.
- `src/services/cenas.service.js`: as regras do jogo, e as contas da página: quantas cenas saltar e quantas páginas há.
- `src/repositories/cenas.repository.js`: o acesso às cenas na base de dados, com o filtro construído no servidor, a projeção, a ordem com desempate e a página.
- `src/models/cena.model.js`: o modelo das cenas, com as regras de cada campo e o índice único no código.
- `src/medir-procura.js`: mostra quantas cenas a base lê para encontrar uma cena pelo código.
- `src/server.js`, `src/rotas/` e `src/db/mongoose.js`: o arranque, as rotas e a ligação, como no passo 5.
- `src/seed.js`: as cenas da história, que reconstroem a base de teste. Só corre numa base acabada em `-teste`.
- `src/controllers/paginas.controller.js` e a pasta `views/`: as páginas do jogo em EJS, como no passo 5.
- `package.json` e `package-lock.json`: o projeto, com o script `medir`, e as versões exatas dos pacotes.
- `.env.example` e `.gitignore`: a configuração sem segredos, já com a base de teste, e o que o Git ignora.

## Como correr

Precisas do Node.js 22 ou mais recente, do teu cluster no Atlas e de internet. Copia esta pasta para fora do repositório e, num terminal dentro dela:

```bash
npm install
cp .env.example .env
```

No Windows, na linha de comandos clássica (cmd), o segundo comando é `copy .env.example .env`.

Abre o `.env` e escreve na linha `MONGODB_URI=` a cadeia de ligação do teu cluster, com a palavra-passe do utilizador da base de dados. Encontras a cadeia no Atlas como no passo 5 da [fase 2 do laboratório do passo 1](../../../01-acesso-a-dados/laboratorios/03-arquitetura-e-setup-node-laboratorio.md#fase-2-o-segredo-fica-só-no-servidor). A linha `DB_NAME=` já diz `fechado-na-escola-teste`. Depois, reconstrói a base de teste e liga o servidor:

```bash
npm run seed
npm run dev
```

O que deves ver: o seed escreve `Ligada à base de dados fechado-na-escola-teste`, uma linha com as cenas apagadas e `Inseridas 11 cenas`. O servidor escreve a mesma linha da base e `Fechado na escola em http://localhost:3000`. No browser, `http://localhost:3000/api/cenas` mostra a primeira página: `"total":11`, `"totalPaginas":3` e cinco cenas, da `carregador` à `porta-principal`. A tabela da [fase 7 do laboratório](../../../01-acesso-a-dados/laboratorios/06-queries-e-paginacao-laboratorio.md#fase-7-cada-linha-do-contrato-verifica-se-com-um-pedido) tem os pedidos da lista e o que cada um responde. Para parar, Ctrl+C.

Noutro terminal, com o jogo ligado ou não, `npm run medir` escreve `Cenas devolvidas: 1` e `Cenas lidas pela base: 1`: com o índice, a base encontra a `sala-12` sem ler as outras cenas.

Se alguma coisa falhar, os problemas mais comuns estão no fim do laboratório, em [Se alguma coisa falhar](../../../01-acesso-a-dados/laboratorios/06-queries-e-paginacao-laboratorio.md#se-alguma-coisa-falhar).

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o Express 5.3.0, o Mongoose 9.11.4 e o EJS 7.0.1, como no passo 5. Não há pacotes novos.

![Rodapé](../../../imagens/rodape.png)
