// exercicio-11/src/server.js: a API dos campos onde se joga o torneio.
// Este ficheiro está certo: os erros estão no package.json.
import express from "express";

const PORTA = process.env.PORT || 3003;

const app = express();

app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", aplicacao: "API dos campos" });
});

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API dos campos em http://localhost:${PORTA}`);
});
