// src/imitacao/dados.js: os documentos com que a base do clube começa.
// Os _id estão escritos à mão, para serem sempre estes. Quando a API reinicia,
// a base volta a ficar assim.
import mongoose from "mongoose";

const id = (texto) => new mongoose.mongo.ObjectId(texto);

export const jogos = [
  { _id: id("6ae513e90dbc3fc3739b880c"), titulo: "Minecraft", genero: "Construção", jogadoresMax: 8, disponivel: true, requisicoes: 14, __v: 0 },
  { _id: id("6ae513e90dbc3fc3739b880d"), titulo: "Mario Kart 8", genero: "Corrida", jogadoresMax: 4, disponivel: false, requisicoes: 21, __v: 0 },
  { _id: id("6ae513e90dbc3fc3739b880e"), titulo: "Tetris", genero: "Puzzle", jogadoresMax: 1, disponivel: true, requisicoes: 3, __v: 0 },
  { _id: id("6ae513e90dbc3fc3739b880f"), titulo: "Rocket League", genero: "Desporto", jogadoresMax: 4, disponivel: true, requisicoes: 9, __v: 0 },
  { _id: id("6ae513e90dbc3fc3739b8810"), titulo: "Among Us", genero: "Festa", jogadoresMax: 15, disponivel: true, requisicoes: 0, __v: 0 },
  { _id: id("6ae513e90dbc3fc3739b8811"), titulo: "Overcooked 2", genero: "Festa", jogadoresMax: 4, disponivel: false, requisicoes: 6, __v: 0 },
];
