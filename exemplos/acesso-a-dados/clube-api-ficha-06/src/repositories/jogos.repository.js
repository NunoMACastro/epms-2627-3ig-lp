// src/repositories/jogos.repository.js: o acesso aos jogos na base de dados.
// É a única camada que usa o modelo Jogo e que fala a linguagem do MongoDB.
import { Jogo } from "../models/jogo.model.js";

/**
 * Procura os jogos do clube.
 * @returns {Promise<object[]>} todos os jogos, com todos os campos
 */
export async function procurarJogos() {
  const jogos = await Jogo.find({});
  return jogos;
}
