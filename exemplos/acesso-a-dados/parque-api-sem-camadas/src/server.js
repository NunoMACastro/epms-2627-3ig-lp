// src/server.js: a API do parque, primeira versão, com tudo neste ficheiro.
// Os dados, a verificação dos pedidos, as regras do parque e as respostas
// estão juntos, como nos servidores de Sistemas de Informação. A versão
// seguinte separa-os em camadas, sem mudar nenhuma das respostas.
import express from "express";

// A porta vem do ambiente: em desenvolvimento, do ficheiro .env.
// Se não estiver definida, a API usa a 3000.
const PORTA = process.env.PORT || 3000;

const app = express();

// As atrações do parque, em memória. São dados temporários: no tema da
// ligação segura, passam a vir do MongoDB Atlas. São as mesmas que inseriste
// no Atlas, com um id numérico em vez do _id.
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

/**
 * Converte um texto num inteiro, ou devolve null se o texto não for um inteiro.
 * @param {string} texto o valor tal como chegou no pedido
 * @returns {number | null}
 */
function paraInteiro(texto) {
  // Number("") e Number("  ") dão 0, e não NaN. Sem esta verificação,
  // ?filaMaxima= (o parâmetro sem valor) seria tratado como ?filaMaxima=0.
  // Um parâmetro repetido, como ?filaMaxima=1&filaMaxima=2, chega como
  // um array, que não é texto: também não é um inteiro.
  if (typeof texto !== "string" || texto.trim() === "") {
    return null;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) ? numero : null;
}

// Rota de estado: serve para confirmar que a API está ligada e a responder.
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", aplicacao: "API do parque" });
});

// GET /api/atracoes, com os filtros opcionais ?categoria= e ?filaMaxima=.
// Só se leem os dois parâmetros que o contrato prevê; os outros são ignorados.
app.get("/api/atracoes", (req, res) => {
  let resultado = atracoes;

  if (req.query.categoria !== undefined) {
    resultado = resultado.filter((atracao) => atracao.categoria === req.query.categoria);
  }

  if (req.query.filaMaxima !== undefined) {
    const filaMaxima = paraInteiro(req.query.filaMaxima);
    if (filaMaxima === null || filaMaxima < 0) {
      res.status(400).json({ erro: "O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior" });
      return;
    }
    resultado = resultado.filter((atracao) => atracao.fila <= filaMaxima);
  }

  res.json(resultado);
});

// GET /api/atracoes/filas-longas. O caminho fixo vem antes do caminho com
// parâmetro. Ao contrário, /filas-longas seria tratado como um :id, e daria 400.
app.get("/api/atracoes/filas-longas", (req, res) => {
  // Regra do parque: uma atração tem a fila longa quando há mais gente à
  // espera do que os lugares de uma volta, e alguém fica para a seguinte.
  const comFilaLonga = atracoes.filter((atracao) => atracao.fila > atracao.lugares);
  res.json(comFilaLonga);
});

// GET /api/atracoes/:id
app.get("/api/atracoes/:id", (req, res) => {
  const id = paraInteiro(req.params.id);
  if (id === null || id < 1) {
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

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API a correr em http://localhost:${PORTA}`);
});
