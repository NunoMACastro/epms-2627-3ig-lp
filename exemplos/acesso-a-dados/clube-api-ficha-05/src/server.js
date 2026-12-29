// src/server.js: o ponto de arranque da API do clube de videojogos.
// Cria a aplicação Express, monta as rotas, liga-se à base e só depois à porta.
import express from "express";
import { ligarBaseDeDados } from "./db/mongoose.js";
import jogosRotas from "./rotas/jogos.rotas.js";

// A 3005, e não a 3000, para poderes ter o jogo Fechado na escola ligado ao
// mesmo tempo.
const PORTA = process.env.PORT || 3005;

const app = express();

// Todos os pedidos começados por /api/jogos seguem para o router dos jogos.
app.use("/api/jogos", jogosRotas);

// Middleware final: nenhuma rota respondeu.
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

// Middleware de erros: o Express reconhece-o pelos quatro parâmetros.
app.use((erro, req, res, next) => {
  // O corpo do pedido não era JSON.
  if (erro.type === "entity.parse.failed") {
    res.status(400).json({ erro: "O corpo do pedido não é JSON válido" });
    return;
  }
  // Qualquer outro erro: a razão fica no terminal, e quem pediu recebe só o 500.
  console.error(`Erro interno: ${erro.message}`);
  res.status(500).json({ erro: "Erro interno do servidor" });
});

await ligarBaseDeDados();

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API do clube em http://localhost:${PORTA}`);
});
