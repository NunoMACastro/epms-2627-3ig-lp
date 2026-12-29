// src/services/jogos.service.js: as regras do clube sobre os jogos.
// Recebe valores simples e devolve valores simples. Não sabe nada de HTTP,
// nem de MongoDB: pede os jogos ao repository.
import { procurarJogos } from "../repositories/jogos.repository.js";

/**
 * Devolve os jogos do clube.
 * @returns {Promise<object[]>} todos os jogos
 */
export async function listarJogos() {
  const jogos = await procurarJogos();
  return jogos;
}
