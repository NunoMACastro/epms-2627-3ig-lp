// experimentar-validacao.js: experimenta a função validarJogo, do exercício 12.
// Corre-se na raiz da pasta, com: node experimentar-validacao.js
import { validarJogo } from "./src/validacao.js";

// Cada objeto é o que os campos do formulário guardam: texto, menos o disponivel,
// que vem de uma caixa de seleção e é sempre true ou false.
const formularios = [
  { titulo: "Monument Valley", genero: "Puzzle", jogadoresMax: "1", disponivel: true },
  { titulo: "", genero: "", jogadoresMax: "", disponivel: false },
  { titulo: "   ", genero: "Festa", jogadoresMax: "4", disponivel: true },
  { titulo: "Fall Guys", genero: "festa", jogadoresMax: "16", disponivel: true },
  { titulo: "Fall Guys", genero: "Festa", jogadoresMax: "17", disponivel: true },
  { titulo: "Pong", genero: "Desporto", jogadoresMax: "0", disponivel: false },
  { titulo: "Pong", genero: "Desporto", jogadoresMax: "-2", disponivel: false },
  { titulo: "Wii Sports", genero: "Desporto", jogadoresMax: "2.5", disponivel: true },
  { titulo: "  Um título com cinquenta carateres, contados à mão.  ", genero: "Construção", jogadoresMax: "4", disponivel: true },
  { titulo: "Um título com cinquenta e um carateres para a regra", genero: "Puzzle", jogadoresMax: "2", disponivel: true },
];

for (const campos of formularios) {
  console.log(JSON.stringify(campos), "dá", JSON.stringify(validarJogo(campos)));
}
