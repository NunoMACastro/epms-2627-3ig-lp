// src/medir-consulta.js: mostra quanto trabalho tem a base para encontrar as atrações de uma categoria.
// Corre-se à parte, como o seed, com a categoria no fim do comando:
//   node --env-file=.env src/medir-consulta.js Radical
// Não muda nada na base: pede ao MongoDB que conte o que leu para responder.
import mongoose from "mongoose";
import { ligarBaseDeDados } from "./db/mongoose.js";
import { Atracao } from "./models/atracao.model.js";

// A categoria está na terceira posição do process.argv, como no apagar-categoria.js.
const categoria = process.argv[2];

try {
  await ligarBaseDeDados();
  // O Mongoose cria os índices do modelo quando se liga, sem esperar por eles.
  // O init devolve a promessa dessa criação: com o await, a medição só começa
  // depois de os índices existirem.
  await Atracao.init();
  // O explain não devolve as atrações: devolve o relatório de como a base as
  // procurou. Com "executionStats", o relatório traz os números da execução.
  const relatorio = await Atracao.find({ categoria: categoria }).explain("executionStats");
  const numeros = relatorio.executionStats;
  console.log(`Atrações devolvidas: ${numeros.nReturned}`);
  console.log(`Atrações lidas pela base: ${numeros.totalDocsExamined}`);
} catch (erro) {
  console.error(`A medição falhou: ${erro.message}`);
}

// Como no seed: sem fechar a ligação, o programa não voltava ao terminal.
await mongoose.disconnect();
