// src/controllers/atracoes.controller.js: a ponte entre o HTTP e o service.
// Lê e verifica o que vem no pedido, chama o service e escolhe o código
// e o corpo da resposta, sempre em JSON, como diz o contrato da API.
import { listarAtracoes, obterAtracao, atracoesComFilaLonga } from "../services/atracoes.service.js";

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

/** GET /api/atracoes, com os filtros opcionais ?categoria= e ?filaMaxima= */
export function listar(req, res) {
  const filtros = {};

  if (req.query.categoria !== undefined) {
    filtros.categoria = req.query.categoria;
  }

  if (req.query.filaMaxima !== undefined) {
    const filaMaxima = paraInteiro(req.query.filaMaxima);
    if (filaMaxima === null || filaMaxima < 0) {
      res.status(400).json({ erro: "O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior" });
      return;
    }
    filtros.filaMaxima = filaMaxima;
  }

  res.json(listarAtracoes(filtros));
}

/** GET /api/atracoes/filas-longas */
export function filasLongas(req, res) {
  res.json(atracoesComFilaLonga());
}

/** GET /api/atracoes/:id */
export function obter(req, res) {
  const id = paraInteiro(req.params.id);
  if (id === null || id < 1) {
    res.status(400).json({ erro: "O identificador da atração tem de ser um número inteiro positivo" });
    return;
  }
  const atracao = obterAtracao(id);
  if (atracao === null) {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  res.json(atracao);
}
