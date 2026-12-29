// experimentar-schema.js: experimenta as regras do schema do jogo, do exercício 6.
// Corre-se com: node experimentar-schema.js
// O validate verifica as regras sem escrever nada na base.
import { Jogo } from "./src/models/jogo.model.js";

const jogos = [
  { titulo: "Fall Guys", genero: "Festa", jogadoresMax: 4, disponivel: true },
  { genero: "Festa", jogadoresMax: 4, disponivel: true },
  { titulo: "Fall Guys", genero: "Terror", jogadoresMax: 4, disponivel: true },
  { titulo: "Fall Guys", genero: "Festa", jogadoresMax: 0, disponivel: true },
  { titulo: "Fall Guys", genero: "Festa", jogadoresMax: 17, disponivel: true },
  { titulo: "Mario Kart 8", genero: "Corrida", jogadoresMax: 16, disponivel: false },
  { titulo: "Tetris", genero: "Puzzle", jogadoresMax: 1, disponivel: true },
  { titulo: "Rocket League", genero: "Desporto", jogadoresMax: 4, disponivel: true },
  { titulo: "  Um título com cinquenta carateres, contados à mão.  ", genero: "Construção", jogadoresMax: 8, disponivel: true },
  { titulo: "   ", genero: "Festa", jogadoresMax: 4, disponivel: true },
  { titulo: "Um título com cinquenta e um carateres para a regra", genero: "Festa", jogadoresMax: 4, disponivel: true },
  { titulo: "Fall Guys", genero: "Festa", jogadoresMax: 4 },
  { titulo: "Fall Guys", genero: "Festa", jogadoresMax: 4, disponivel: true, requisicoes: -1 },
];

for (const dados of jogos) {
  const jogo = new Jogo(dados);
  try {
    await jogo.validate();
    console.log(JSON.stringify(dados), "é aceite, com", JSON.stringify(jogo));
  } catch (erro) {
    const mensagens = Object.values(erro.errors).map((falha) => falha.message);
    console.log(JSON.stringify(dados), "é recusado:", mensagens.join(". "));
  }
}
