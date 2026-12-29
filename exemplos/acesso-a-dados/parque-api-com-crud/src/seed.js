// src/seed.js: reconstrói a base de teste do parque com as oito atrações.
// Corre-se à parte, com npm run seed. Apaga primeiro as atrações que lá
// estiverem, por isso pode correr-se as vezes que for preciso: depois de cada
// experiência, a base volta a ficar como estava no início.
import mongoose from "mongoose";
import { ligarBaseDeDados } from "./db/mongoose.js";
import { Atracao } from "./models/atracao.model.js";

// As atrações do parque, as mesmas do laboratório do Atlas, sem o _id:
// o MongoDB dá um a cada atração quando a insere.
const atracoes = [
  { nome: "Montanha-russa Vertigem", categoria: "Radical", fila: 30, lugares: 24, precoCentimos: 450 },
  { nome: "Carrossel", categoria: "Calma", fila: 12, lugares: 40, precoCentimos: 150 },
  { nome: "Torre de queda", categoria: "Radical", fila: 0, lugares: 12, precoCentimos: 380 },
  { nome: "Roda gigante", categoria: "Calma", fila: 4, lugares: 48, precoCentimos: 250 },
  { nome: "Barco pirata", categoria: "Radical", fila: 18, lugares: 36, precoCentimos: 300 },
  { nome: "Comboio panorâmico", categoria: "Calma", fila: 22, lugares: 20, precoCentimos: 200 },
  { nome: "Casa assombrada", categoria: "Terror", fila: 9, lugares: 6, precoCentimos: 320 },
  { nome: "Mina abandonada", categoria: "Terror", fila: 2, lugares: 8, precoCentimos: 280 },
];

try {
  await ligarBaseDeDados();
  // O seed apaga todas as atrações da base onde está ligado. Na base parque,
  // a do laboratório do Atlas, perdias o que lá inseriste à mão. Por isso,
  // só continua se o nome da base acabar em -teste.
  const nomeDaBase = mongoose.connection.name;
  if (!nomeDaBase.endsWith("-teste")) {
    console.error(`O seed só corre numa base de teste, e esta é a ${nomeDaBase}. Muda o DB_NAME no .env.`);
  } else {
    const apagadas = await Atracao.deleteMany({});
    console.log(`Apagadas ${apagadas.deletedCount} atrações`);
    // O insertMany verifica cada atração com as regras do schema antes de inserir.
    const inseridas = await Atracao.insertMany(atracoes);
    console.log(`Inseridas ${inseridas.length} atrações`);
  }
} catch (erro) {
  console.error(`O seed falhou: ${erro.message}`);
}

// A ligação fica aberta até alguém a fechar. Sem esta linha, o programa
// ficava à espera e não voltava ao terminal.
await mongoose.disconnect();
