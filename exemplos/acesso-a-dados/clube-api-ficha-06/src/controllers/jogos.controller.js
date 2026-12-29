// src/controllers/jogos.controller.js: a ponte entre o HTTP e o service.
// Lê e verifica o que vem no pedido, chama o service e escolhe o código
// e o corpo da resposta, sempre em JSON, como diz o contrato da API.
import { listarJogos } from "../services/jogos.service.js";

/**
 * Converte um texto num inteiro, ou devolve null se o texto não for um inteiro.
 * É a do tema 04: ainda ninguém a usa neste ficheiro.
 * @param {string} texto o valor tal como chegou no pedido
 * @returns {number | null}
 */
function paraInteiro(texto) {
  // Number("") dá 0, e um parâmetro repetido chega numa lista: os dois ficam
  // de fora antes do Number.
  if (typeof texto !== "string" || texto.trim() === "") {
    return null;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) ? numero : null;
}

/** GET /api/jogos */
export async function listar(req, res) {
  const jogos = await listarJogos();
  res.json(jogos);
}
