// experimentar-criar.js: experimenta a função criarJogo, do exercício 7, sem a página.
// Corre-se na raiz da pasta, com a API ligada noutro terminal: node experimentar-criar.js
import { criarJogo } from "./src/api-clube.js";

// O clube já tem o Minecraft, e a API recusa o segundo jogo.
const jogos = [
  { titulo: "Monument Valley", genero: "Puzzle", jogadoresMax: 1, disponivel: true },
  { titulo: "Minecraft", genero: "Construção", jogadoresMax: 8, disponivel: true },
];

for (const jogo of jogos) {
  try {
    const criado = await criarJogo(jogo);
    console.log(`${jogo.titulo}: a função devolveu`, criado);
  } catch (erro) {
    console.log(`${jogo.titulo}: a função lançou um erro, com a mensagem "${erro.message}"`);
  }
}
