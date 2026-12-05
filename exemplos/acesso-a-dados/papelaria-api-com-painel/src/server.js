// src/server.js: o ponto de arranque da API da papelaria.
// Cria a aplicação Express, deixa o painel em React usar a API, monta as rotas,
// liga-se à base de dados e só depois à porta. As regras e as consultas estão nas camadas.
import express from "express";
import { ligarBaseDeDados } from "./db/mongoose.js";
import artigosRotas from "./rotas/artigos.rotas.js";

// A porta vem do ambiente: em desenvolvimento, do ficheiro .env.
// Se não estiver definida, a API usa a 3000.
const PORTA = process.env.PORT || 3000;

const app = express();

// A origem do painel: o endereço que o Vite lhe dá. Uma origem é o protocolo,
// o nome do computador e a porta, e http://localhost:5174 já seria outra.
const ORIGEM_DO_PAINEL = "http://localhost:5173";

// Middleware do CORS, só para os pedidos à API: diz ao browser que a página do
// painel, que vem de outra origem, pode ler as respostas. Não protege a API:
// um programa que não seja um browser ignora estes cabeçalhos.
app.use("/api", (req, res, next) => {
  res.set("Access-Control-Allow-Origin", ORIGEM_DO_PAINEL);
  // Antes de um POST com JSON, ou de um DELETE, o browser pergunta, com um
  // pedido OPTIONS, se o pode enviar. Estes dois cabeçalhos são a resposta:
  // os métodos e os cabeçalhos que a API aceita de outra origem.
  res.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  // A pergunta não segue para as rotas: responde-se aqui, sem corpo.
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
});

// Lê o corpo dos pedidos que chegam em JSON e põe-no em req.body, já como
// objeto. Sem esta linha, o req.body ficava undefined em todos os pedidos.
app.use(express.json());

// Rota de estado: serve para confirmar que a API está ligada e a responder.
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", aplicacao: "API da papelaria" });
});

// Todos os pedidos começados por /api/artigos seguem para o router dos artigos.
app.use("/api/artigos", artigosRotas);

// Middleware final: nenhuma rota respondeu. Responde em JSON, como o resto
// da API, para quem a usa encontrar sempre o erro no mesmo sítio.
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

// Middleware de erros: o Express só o chama quando um pedido acabou num erro,
// e reconhece-o pelos quatro parâmetros. Responde sempre em JSON, sem
// pormenores internos.
app.use((erro, req, res, next) => {
  // O express.json() não conseguiu ler o corpo: o texto não era JSON.
  if (erro.type === "entity.parse.failed") {
    res.status(400).json({ erro: "O corpo do pedido não é JSON válido" });
    return;
  }
  // Uma ou mais regras do schema falharam. O erro traz, em erro.errors, um
  // objeto com um campo por cada regra que falhou, e cada um tem a mensagem
  // que escreveste no schema. A resposta junta-as todas num só texto.
  if (erro.name === "ValidationError") {
    const mensagens = Object.values(erro.errors).map((falha) => falha.message);
    res.status(400).json({ erro: mensagens.join(". ") });
    return;
  }
  // Qualquer outro erro é um problema do servidor, e não de quem pediu.
  // A razão fica no terminal, para quem programa; o cliente recebe só o 500.
  console.error(`Erro interno: ${erro.message}`);
  res.status(500).json({ erro: "Erro interno do servidor" });
});

// Primeiro a ligação à base, e só depois o servidor: uma API que não chega aos
// dados não deve começar a aceitar pedidos. Se a ligação falhar, a API termina
// com a razão escrita no terminal.
try {
  await ligarBaseDeDados();
} catch (erro) {
  console.error(`Não foi possível ligar à base de dados: ${erro.message}`);
  process.exit(1);
}

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível ligar a API: ${erro.message}`);
    return;
  }
  console.log(`API a correr em http://localhost:${PORTA}`);
});
