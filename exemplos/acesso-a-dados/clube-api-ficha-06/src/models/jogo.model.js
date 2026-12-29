// src/models/jogo.model.js: o modelo dos jogos do clube, com os dez jogos.
// Usa-se como um modelo do Mongoose, mas os jogos estão em memória, para a
// ficha se fazer sem o Atlas. Não precisas de mudar este ficheiro.
import { criarModelo } from "../imitacao/modelo.js";

// O tipo de cada campo, como num schema.
const campos = { titulo: String, genero: String, jogadoresMax: Number, disponivel: Boolean, requisicoes: Number };

const jogos = [
  { _id: "6ae513e90dbc3fc3739b880c", titulo: "Minecraft", genero: "Construção", jogadoresMax: 8, disponivel: true, requisicoes: 14 },
  { _id: "6ae513e90dbc3fc3739b880d", titulo: "Mario Kart 8", genero: "Corrida", jogadoresMax: 4, disponivel: false, requisicoes: 21 },
  { _id: "6ae513e90dbc3fc3739b880e", titulo: "Tetris", genero: "Puzzle", jogadoresMax: 1, disponivel: true, requisicoes: 3 },
  { _id: "6ae513e90dbc3fc3739b880f", titulo: "Rocket League", genero: "Desporto", jogadoresMax: 4, disponivel: true, requisicoes: 9 },
  { _id: "6ae513e90dbc3fc3739b8810", titulo: "Among Us", genero: "Festa", jogadoresMax: 15, disponivel: true, requisicoes: 0 },
  { _id: "6ae513e90dbc3fc3739b8811", titulo: "Overcooked 2", genero: "Festa", jogadoresMax: 4, disponivel: false, requisicoes: 6 },
  { _id: "6ae513e90dbc3fc3739b8812", titulo: "EA Sports FC 25", genero: "Desporto", jogadoresMax: 4, disponivel: true, requisicoes: 14 },
  { _id: "6ae513e90dbc3fc3739b8813", titulo: "Portal 2", genero: "Puzzle", jogadoresMax: 2, disponivel: false, requisicoes: 9 },
  { _id: "6ae513e90dbc3fc3739b8814", titulo: "Just Dance 2025", genero: "Festa", jogadoresMax: 6, disponivel: true, requisicoes: 6 },
  { _id: "6ae513e90dbc3fc3739b8815", titulo: "Stardew Valley", genero: "Construção", jogadoresMax: 4, disponivel: true, requisicoes: 3 },
];

// O true faz cada consulta escrever no terminal o que saiu da base.
export const Jogo = criarModelo("Jogo", campos, jogos, true);
