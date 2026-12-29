// src/server.js: a API do parque, ligada ao MongoDB Atlas.
// É um servidor como o de Sistemas de Informação, já organizado como projeto,
// com um passo a mais: a lista das atrações passa a vir da base de dados, através
// do Mongoose. A rota de detalhe ainda lê do array.
import express from "express";
import { ligarBaseDeDados } from "./db/mongoose.js";
import { Atracao } from "./models/atracao.model.js";

const app = express();

// A porta vem do ambiente: em desenvolvimento, do ficheiro .env.
// Se não estiver definida, a API usa a 3000.
const PORTA = process.env.PORT || 3000;

// As atrações em memória, com um id numérico. A lista já não as usa, porque vem
// da base. Ficam só para a rota de detalhe, até ao tema da ligação segura, em
// que o id numérico dá lugar ao _id que o MongoDB dá a cada documento.
const atracoes = [
  { id: 1, nome: "Montanha-russa Vertigem", categoria: "Radical", fila: 30, lugares: 24, precoCentimos: 450 },
  { id: 2, nome: "Carrossel", categoria: "Calma", fila: 12, lugares: 40, precoCentimos: 150 },
  { id: 3, nome: "Torre de queda", categoria: "Radical", fila: 0, lugares: 12, precoCentimos: 380 },
  { id: 4, nome: "Roda gigante", categoria: "Calma", fila: 4, lugares: 48, precoCentimos: 250 },
  { id: 5, nome: "Barco pirata", categoria: "Radical", fila: 18, lugares: 36, precoCentimos: 300 },
  { id: 6, nome: "Comboio panorâmico", categoria: "Calma", fila: 22, lugares: 20, precoCentimos: 200 },
  { id: 7, nome: "Casa assombrada", categoria: "Terror", fila: 9, lugares: 6, precoCentimos: 320 },
  { id: 8, nome: "Mina abandonada", categoria: "Terror", fila: 2, lugares: 8, precoCentimos: 280 },
];

// Middleware de registo: escreve no terminal cada pedido que chega,
// e passa-o à frente. Está antes das rotas, para ver todos os pedidos.
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Rota de estado: serve para confirmar que a API está ligada e a responder.
// Responde em JSON, como todas as rotas de uma API.
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", aplicacao: "API do parque" });
});

// Lista de atrações, lida da base de dados. Com ?categoria=Radical, só as dessa
// categoria: o filtro é o mesmo documento que escreveste na barra de consultas
// do Atlas, { categoria: "Radical" }.
// A função é async porque perguntar à base demora: o await espera pela
// resposta do Atlas sem parar o servidor, que continua a atender outros pedidos.
app.get("/api/atracoes", async (req, res) => {
  const categoria = req.query.categoria;
  if (categoria) {
    const daCategoria = await Atracao.find({ categoria });
    res.json(daCategoria);
    return;
  }
  const todas = await Atracao.find();
  res.json(todas);
});

// Uma atração: GET /api/atracoes/2. O :id é um parâmetro de rota.
// Ainda lê do array, por isso usa o id de 1 a 8, e não o _id da base.
app.get("/api/atracoes/:id", (req, res) => {
  const id = Number(req.params.id); // chega como texto, "2", e passa a número
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ erro: "O identificador da atração tem de ser um número inteiro positivo" });
    return;
  }
  const atracao = atracoes.find((atracao) => atracao.id === id);
  if (!atracao) {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  res.json(atracao);
});

// Middleware final: só chega aqui um pedido a que nenhuma rota respondeu.
// Numa API, até o "não encontrado" é uma resposta em JSON.
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

// Primeiro a ligação à base, e só depois o servidor: uma API que não chega aos
// dados não deve começar a aceitar pedidos. Se a ligação falhar, a API termina
// com a razão escrita no terminal.
try {
  await ligarBaseDeDados();
} catch (erro) {
  console.error(`Não foi possível ligar à base de dados: ${erro.message}`);
  process.exit(1);
}

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API a correr em http://localhost:${PORTA}`);
});
