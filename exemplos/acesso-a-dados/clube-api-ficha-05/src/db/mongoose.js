// src/db/mongoose.js: a ligação do Mongoose à base de dados, aberta uma vez, no arranque.
// Na ficha, a base é imitada: as duas linhas do imitarBase são a única diferença
// para a ligação ao Atlas, que lia a cadeia do .env.
import mongoose from "mongoose";
import { imitarBase } from "../imitacao/base.js";
import { jogos } from "../imitacao/dados.js";

/**
 * Liga o Mongoose à base do clube, em memória, com os seis jogos do início.
 * @returns {Promise<void>} cumprida quando a ligação está aberta
 */
export async function ligarBaseDeDados() {
  imitarBase({ jogos: jogos });
  await mongoose.connect("mongodb://base-imitada", { dbName: "clube-teste" });
  console.log(`Ligada à base de dados ${mongoose.connection.name}, imitada em memória`);
}
