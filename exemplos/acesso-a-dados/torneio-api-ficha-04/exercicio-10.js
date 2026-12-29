// exercicio-10.js: os campos onde se joga o torneio, com três erros no controller.
// Corre-se com: node exercicio-10.js
// O contrato: GET /api/campos lista os campos, com o filtro opcional ?lugares=, um
// inteiro, 1 ou mais, que dá só os campos com esse número de lugares, ou mais.
// GET /api/campos/:id mostra um campo: 200, 400 se o id não for um inteiro
// positivo, 404 se o campo não existir. O service e a paraInteiro estão certos.
import express from "express";

const campos = [
  { id: 1, nome: "Pavilhão", lugares: 200 },
  { id: 2, nome: "Campo de cima", lugares: 60 },
  { id: 3, nome: "Campo de baixo", lugares: 40 },
];

// O service.
function listarCampos(filtros) {
  if (filtros.lugares === undefined) {
    return campos;
  }
  return campos.filter((campo) => campo.lugares >= filtros.lugares);
}

function obterCampo(id) {
  const campo = campos.find((campo) => campo.id === id);
  if (!campo) {
    return null;
  }
  return campo;
}

// O controller.
function paraInteiro(texto) {
  if (typeof texto !== "string" || texto.trim() === "") {
    return null;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) ? numero : null;
}

function listar(req, res) {
  const lugares = Number(req.query.lugares);
  if (!Number.isInteger(lugares) || lugares < 1) {
    res.status(400).json({ erro: "O parâmetro lugares tem de ser um número inteiro, 1 ou maior" });
    return;
  }
  res.json(listarCampos({ lugares }));
}

function obter(req, res) {
  const id = paraInteiro(req.params.id);
  if (id === null || id < 1) {
    res.json({ erro: "O identificador do campo tem de ser um número inteiro positivo" });
    return;
  }
  const campo = obterCampo(id);
  if (campo === undefined) {
    res.status(404).json({ erro: `Não existe o campo ${id}` });
    return;
  }
  res.json(campo);
}

const app = express();
app.get("/api/campos", listar);
app.get("/api/campos/:id", obter);

// A porta 0 pede ao computador uma porta livre qualquer, só para esta experiência.
const servidor = app.listen(0, async () => {
  const casos = ["/api/campos", "/api/campos?lugares=60", "/api/campos?lugares=", "/api/campos?lugares=muitos", "/api/campos/2", "/api/campos/9", "/api/campos/abc"];
  for (const caminho of casos) {
    const resposta = await fetch(`http://localhost:${servidor.address().port}${caminho}`);
    console.log(`GET ${caminho}\n   ${resposta.status} ${await resposta.text()}`);
  }
  servidor.close();
});
