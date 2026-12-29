// src/server.js: o ponto de arranque da API do clube de videojogos.
// Cria a aplicação Express, monta as rotas e liga-se à porta. Não se liga a
// nenhuma base de dados: os jogos estão em memória, no modelo.
import express from "express";
import jogosRotas from "./rotas/jogos.rotas.js";

// A 3006, e não a 3000, para poderes ter o jogo Fechado na escola ligado ao
// mesmo tempo.
const PORTA = process.env.PORT || 3006;

const app = express();

// Todos os pedidos começados por /api/jogos seguem para o router dos jogos.
app.use("/api/jogos", jogosRotas);

// Middleware final: nenhuma rota respondeu.
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

// Middleware de erros: a razão fica no terminal, e quem pediu recebe só o 500.
app.use((erro, req, res, next) => {
  console.error(`Erro interno: ${erro.message}`);
  res.status(500).json({ erro: "Erro interno do servidor" });
});

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API do clube em http://localhost:${PORTA}`);
});
