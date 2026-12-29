// exercicio-11.js: os acessórios do clube, com três erros, um em cada função.
// Corre-se com: node exercicio-11.js
// Cada caso começa com os quatro acessórios do início. O programa mostra o que
// a função devolveu e os acessórios que ficaram na base.
import mongoose from "mongoose";
import { imitarBase } from "./src/imitacao/base.js";

const acessorioSchema = new mongoose.Schema({
  nome: { type: String, required: [true, "O nome é obrigatório"] },
  tipo: { type: String, required: [true, "O tipo é obrigatório"] },
  quantidade: { type: Number, min: [0, "A quantidade não pode ser negativa"] },
  emUso: Boolean,
});
const Acessorio = mongoose.model("Acessorio", acessorioSchema, "acessorios");

const AUSCULTADORES = "6ae513e90dbc3fc3739b8901";
const VOLANTE = "6ae513e90dbc3fc3739b8903";
const NENHUM = "000000000000000000000000";
const INICIO = [
  { _id: AUSCULTADORES, nome: "Auscultadores", tipo: "Som", quantidade: 5, emUso: false },
  { _id: "6ae513e90dbc3fc3739b8902", nome: "Microfone", tipo: "Som", quantidade: 1, emUso: false },
  { _id: VOLANTE, nome: "Volante", tipo: "Comando", quantidade: 1, emUso: true },
  { _id: "6ae513e90dbc3fc3739b8904", nome: "Tapete de dança", tipo: "Comando", quantidade: 2, emUso: false },
];

/**
 * Apaga os acessórios de um tipo. Sem o tipo, não apaga nenhum.
 * @param {string | undefined} tipo o tipo, como "Som"
 * @returns {Promise<number>} quantos apagou
 */
async function apagarDoTipo(tipo) {
  const filtro = {};
  if (tipo) {
    filtro.tipo = tipo;
  }
  const resultado = await Acessorio.deleteMany(filtro);
  return resultado.deletedCount;
}

/**
 * Apaga um acessório, se ninguém o estiver a usar.
 * @param {string} id um identificador já verificado
 * @returns {Promise<string>} "apagado", "nao-existe" ou "em-uso"
 */
async function apagarAcessorio(id) {
  const acessorio = await Acessorio.findById(id);
  if (acessorio === null) {
    return "nao-existe";
  }
  if (!acessorio.emUso) {
    return "em-uso";
  }
  await Acessorio.findByIdAndDelete(id);
  return "apagado";
}

/**
 * Altera os campos recebidos de um acessório, se os valores cumprirem as regras do schema.
 * @param {string} id um identificador já verificado
 * @param {object} dados os campos a alterar
 * @returns {Promise<object | null>} o acessório depois da alteração, ou null se não existir
 */
async function alterarPorId(id, dados) {
  const resultado = await Acessorio.updateOne({ _id: id }, dados, { runValidators: true });
  return resultado;
}

const casos = [
  ['apagarDoTipo("Som")', () => apagarDoTipo("Som")],
  ["apagarDoTipo(undefined)", () => apagarDoTipo(undefined)],
  ["apagarAcessorio, com os Auscultadores, que ninguém está a usar", () => apagarAcessorio(AUSCULTADORES)],
  ["apagarAcessorio, com o Volante, que está em uso", () => apagarAcessorio(VOLANTE)],
  ["alterarPorId, os Auscultadores para quantidade 4", () => alterarPorId(AUSCULTADORES, { quantidade: 4 })],
  ["alterarPorId, os Auscultadores para quantidade -1", () => alterarPorId(AUSCULTADORES, { quantidade: -1 })],
  ["alterarPorId, com um _id que não existe", () => alterarPorId(NENHUM, { quantidade: 4 })],
];

imitarBase({}, false);
await mongoose.connect("mongodb://base-imitada", { dbName: "clube-teste" });
for (const [nome, caso] of casos) {
  await Acessorio.deleteMany({});
  await Acessorio.insertMany(INICIO);
  console.log(nome);
  try {
    console.log(`   devolveu ${JSON.stringify(await caso())}`);
  } catch (erro) {
    console.log(`   recusou, com a mensagem: ${Object.values(erro.errors ?? { erro }).map((falha) => falha.message).join(". ")}`);
  }
  const ficaram = await Acessorio.find({});
  console.log(`   ficaram ${ficaram.map((acessorio) => `${acessorio.nome} (${acessorio.quantidade})`).join(", ") || "nenhuns"}`);
}
await mongoose.disconnect();
