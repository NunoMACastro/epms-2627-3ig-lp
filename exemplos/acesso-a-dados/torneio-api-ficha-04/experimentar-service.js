// experimentar-service.js: experimenta o service do torneio, sem servidor.
// Corre-se com: node experimentar-service.js
import { listarEquipas, obterEquipa } from "./src/services/torneio.service.js";

console.log("listarEquipas():", JSON.stringify(listarEquipas()));
console.log("obterEquipa(3):", JSON.stringify(obterEquipa(3)));
console.log("obterEquipa(9):", JSON.stringify(obterEquipa(9)));
