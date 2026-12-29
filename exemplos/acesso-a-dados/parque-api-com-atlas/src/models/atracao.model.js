// src/models/atracao.model.js: o modelo das atrações do parque, no Mongoose.
// O schema descreve a forma dos documentos da coleção atracoes, a mesma que
// inseriste no Atlas: cada campo e o seu tipo. O modelo é o que o resto da API
// usa para falar com essa coleção.
import mongoose from "mongoose";

const atracaoSchema = new mongoose.Schema({
  nome: String,
  categoria: String,
  fila: Number,
  lugares: Number,
  precoCentimos: Number,
  // A localização está embutida: é um documento dentro da atração, e o schema
  // descreve-a da mesma forma, com os seus próprios campos.
  localizacao: {
    zona: String,
    numero: Number,
  },
  // A referência ao mecânico, que só o Tornado tem, desde o laboratório do
  // Atlas: guarda o _id de um documento da coleção mecanicos.
  mecanicoId: mongoose.Schema.Types.ObjectId,
});

// O terceiro argumento é o nome da coleção. Sem ele, o Mongoose inventava o
// nome a partir do nome do modelo, com as regras do plural em inglês: "Atracao"
// dava "atracaos", e as consultas iam a uma coleção vazia. Escrever o nome
// evita a surpresa.
export const Atracao = mongoose.model("Atracao", atracaoSchema, "atracoes");
