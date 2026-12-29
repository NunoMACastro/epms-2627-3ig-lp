// src/dados/torneio.dados.js: as equipas e os jogos do torneio, em memória.
// São dados temporários, fictícios. Nos jogos, casa e fora são ids de equipas.

export const equipas = [
  { id: 1, nome: "12.º IG", cor: "azul" },
  { id: 2, nome: "11.º IG", cor: "vermelho" },
  { id: 3, nome: "10.º DS", cor: "verde" },
  { id: 4, nome: "11.º PI", cor: "amarelo" },
];

export const jogos = [
  { id: 1, jornada: 1, casa: 1, fora: 2, golosCasa: 3, golosFora: 1 },
  { id: 2, jornada: 1, casa: 3, fora: 4, golosCasa: 2, golosFora: 2 },
  { id: 3, jornada: 2, casa: 1, fora: 3, golosCasa: 0, golosFora: 1 },
  { id: 4, jornada: 2, casa: 2, fora: 4, golosCasa: 4, golosFora: 0 },
];
