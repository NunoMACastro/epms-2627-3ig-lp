// experimentar-campos.js: experimenta a função lerCamposDoJogo, do exercício 5.
// Corre-se com: node experimentar-campos.js
import { lerCamposDoJogo } from "./src/controllers/campos.js";

// Cada corpo é o que um pedido podia trazer em req.body.
const corpos = [
  { titulo: "Fall Guys", genero: "Festa", jogadoresMax: 4, disponivel: true },
  { titulo: "Fall Guys", disponivel: "true" },
  { titulo: "Fall Guys", requisicoes: 0 },
  { titulo: "Fall Guys", jogadorMax: 4 },
  { jogadoresMax: 4.5 },
  { titulo: { $ne: null } },
  [],
  null,
  {},
  { disponivel: false },
];

for (const corpo of corpos) {
  console.log(JSON.stringify(corpo), "dá", JSON.stringify(lerCamposDoJogo(corpo)));
}
