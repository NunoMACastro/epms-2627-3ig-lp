// src/server.js: o ponto de arranque da API do torneio de futsal da escola.
// Por agora, só tem a rota de estado, e a configuração está escrita no código.
import express from "express";

const PORTA = 3003;

const app = express();

// Rota de estado: serve para confirmar que a API está ligada e a responder.
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", torneio: "Torneio de futsal" });
});

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API do torneio em http://localhost:${PORTA}`);
});
