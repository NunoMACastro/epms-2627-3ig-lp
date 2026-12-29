// src/models/jogo.model.js: o modelo dos jogos do clube, no Mongoose.
// O schema diz só o tipo de cada campo. Faltam as regras do contrato.
import mongoose from "mongoose";

const jogoSchema = new mongoose.Schema({
  titulo: String,
  genero: String,
  jogadoresMax: Number,
  disponivel: Boolean,
  requisicoes: Number,
});

// O terceiro argumento é o nome da coleção.
export const Jogo = mongoose.model("Jogo", jogoSchema, "jogos");
