// src/models/atracao.model.js: o modelo das atrações do parque, no Mongoose.
// O schema descreve a forma dos documentos da coleção atracoes e guarda as
// regras de cada campo: o que é obrigatório, os mínimos e as categorias.
// Tudo o que cria atrações passa por estas regras: a API, o seed e os scripts.
// As alterações só passam quando o pedido leva o runValidators.
import mongoose from "mongoose";
// As categorias das atrações do parque. Uma atração de outra categoria é recusada.
import { CATEGORIAS } from "../categorias.js";

const atracaoSchema = new mongoose.Schema({
  nome: {
    type: String,
    // O segundo valor de cada regra é a mensagem que a API devolve quando
    // a regra falha. Sem ele, o Mongoose escrevia uma mensagem em inglês.
    required: [true, "O nome é obrigatório"],
    // O trim tira os espaços do início e do fim antes de verificar e guardar.
    // Um nome só com espaços fica vazio, e o required recusa-o.
    trim: true,
    maxlength: [60, "O nome tem no máximo 60 carateres"],
  },
  categoria: {
    type: String,
    required: [true, "A categoria é obrigatória"],
    enum: { values: CATEGORIAS, message: "A categoria tem de ser Radical, Calma ou Terror" },
    // O index: true pede ao MongoDB um índice na categoria, porque a lista das
    // atrações filtra quase sempre por ela. Com o índice, a base encontra as
    // atrações de uma categoria sem ler as das outras.
    index: true,
  },
  fila: {
    type: Number,
    required: [true, "A fila é obrigatória"],
    min: [0, "A fila não pode ser negativa"],
  },
  lugares: {
    type: Number,
    required: [true, "Os lugares são obrigatórios"],
    min: [1, "Uma volta tem de ter pelo menos 1 lugar"],
  },
  precoCentimos: {
    type: Number,
    required: [true, "O preço é obrigatório"],
    min: [1, "O preço tem de ser de pelo menos 1 cêntimo"],
  },
});

// O terceiro argumento é o nome da coleção, escrito à mão, para o Mongoose
// não o inventar com as regras do plural em inglês.
export const Atracao = mongoose.model("Atracao", atracaoSchema, "atracoes");
