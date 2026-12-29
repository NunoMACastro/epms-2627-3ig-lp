// exportar.js: escreve os jogos do torneio num ficheiro CSV, que se abre numa
// folha de cálculo. Corre-se com: node exportar.js
// Cria a pasta exportacoes e volta a escrever o ficheiro sempre que corre.
import { mkdirSync, writeFileSync } from "node:fs";

const jogos = [
  { jornada: 1, casa: "12.º IG", fora: "11.º IG", golosCasa: 3, golosFora: 1 },
  { jornada: 1, casa: "10.º DS", fora: "11.º PI", golosCasa: 2, golosFora: 2 },
  { jornada: 2, casa: "12.º IG", fora: "10.º DS", golosCasa: 0, golosFora: 1 },
  { jornada: 2, casa: "11.º IG", fora: "11.º PI", golosCasa: 4, golosFora: 0 },
];

// A primeira linha tem os nomes das colunas, e cada jogo é uma linha.
const linhas = ["jornada;casa;fora;golosCasa;golosFora"];
for (const jogo of jogos) {
  linhas.push(`${jogo.jornada};${jogo.casa};${jogo.fora};${jogo.golosCasa};${jogo.golosFora}`);
}

mkdirSync("exportacoes", { recursive: true });
writeFileSync("exportacoes/jogos.csv", linhas.join("\n") + "\n");
console.log(`Escritos ${jogos.length} jogos em exportacoes/jogos.csv`);
