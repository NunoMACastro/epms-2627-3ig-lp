// src/controllers/jogos.controller.js: a ponte entre o HTTP e o service.
// Lê e verifica o que vem no pedido, chama o service e escolhe o código
// e o corpo da resposta, sempre em JSON, como diz o contrato da API.
import { listarJogos } from "../services/jogos.service.js";

/** GET /api/jogos */
export async function listar(req, res) {
  const jogos = await listarJogos();
  res.json(jogos);
}
