![Cabeçalho](../../../imagens/cabecalho.png)

# API do torneio, ponto de partida da ficha 03

A `torneio-api`, a API do torneio de futsal da escola, como um colega a começou: arranca e responde, mas não tem scripts, nem configuração à parte, nem Git. É o ponto de partida da [ficha do tema Arquitetura e setup Node](../../../01-acesso-a-dados/exercicios/03-arquitetura-e-setup-node-exercicios.md), que prepara o projeto para crescer.

## O que está nesta pasta

- `src/server.js`: o arranque da API, na porta 3003, com a rota de estado.
- `package.json` e `package-lock.json`: o projeto e as versões exatas dos pacotes.
- `exportar.js`: escreve os jogos do torneio num ficheiro CSV. É usado no exercício 9.
- `exercicio-11/`: o projeto com erros do exercício 11.

Faltam de propósito o `.env`, o `.env.example` e o `.gitignore`: são exercícios da ficha.

## Como correr

Precisas do Node.js 22 ou mais recente, do Git e de internet, só para instalar o Express.

1. Copia esta pasta para a tua pasta de trabalho, fora do repositório, e abre um terminal dentro dela. Tem de ficar fora do repositório porque vai ter o seu próprio Git.
2. Instala o Express e arranca a API:

   ```bash
   npm install
   node src/server.js
   ```

   O que deves ver: `API do torneio em http://localhost:3003`. No browser, `http://localhost:3003/api/estado` mostra `{"estado":"ok","torneio":"Torneio de futsal"}`.

Para parar a API, Ctrl+C no terminal.

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o Express 5.3.0.

![Rodapé](../../../imagens/rodape.png)
