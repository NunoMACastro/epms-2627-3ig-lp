// src/server.js: o ponto de arranque da API do torneio de futsal da escola.
// Por agora, só tem a rota de estado.
import express from "express";

// A 3004, e não a 3000, para poderes ter o jogo Fechado na escola ligado ao
// mesmo tempo.
const PORTA = process.env.PORT || 3004;

const app = express();

// Rota de estado: serve para confirmar que a API está ligada e a responder.
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", aplicacao: "API do torneio de futsal" });
});

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API do torneio em http://localhost:${PORTA}`);
});
