// src/dados/atracoes.dados.js: as atrações do parque, em memória.
// São dados temporários: no tema da ligação segura, passam a vir do MongoDB Atlas.
// As atrações são as mesmas que inseriste no Atlas, com um id numérico em vez do _id.

export const atracoes = [
  { id: 1, nome: "Montanha-russa Vertigem", categoria: "Radical", fila: 30, lugares: 24, precoCentimos: 450 },
  { id: 2, nome: "Carrossel", categoria: "Calma", fila: 12, lugares: 40, precoCentimos: 150 },
  { id: 3, nome: "Torre de queda", categoria: "Radical", fila: 0, lugares: 12, precoCentimos: 380 },
  { id: 4, nome: "Roda gigante", categoria: "Calma", fila: 4, lugares: 48, precoCentimos: 250 },
  { id: 5, nome: "Barco pirata", categoria: "Radical", fila: 18, lugares: 36, precoCentimos: 300 },
  { id: 6, nome: "Comboio panorâmico", categoria: "Calma", fila: 22, lugares: 20, precoCentimos: 200 },
  { id: 7, nome: "Casa assombrada", categoria: "Terror", fila: 9, lugares: 6, precoCentimos: 320 },
  { id: 8, nome: "Mina abandonada", categoria: "Terror", fila: 2, lugares: 8, precoCentimos: 280 },
];
