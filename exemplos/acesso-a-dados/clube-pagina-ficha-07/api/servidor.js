// api/servidor.js: a API do clube, com os dados em memória, para a página ter com quem falar.
// Corre-se com npm run api, noutro terminal, e não precisa do Atlas nem de instalar nada.
// Não precisas de ler nem de mudar este ficheiro para fazer a ficha: o que a API aceita
// e responde está nos contratos do enunciado.
//   npm run api          os dez jogos, com meio segundo de espera em cada resposta
//   npm run api:vazia    sem jogos nem sugestões
//   npm run api:trocada  a página 2 demora dois segundos, e as outras meio segundo
import { createServer } from "node:http";

const PORTA = 3006;
const ORIGEM_DA_PAGINA = "http://localhost:5173";
const modo = process.argv[2] ?? "";
const vazia = modo === "vazia";

const GENEROS = ["Construção", "Corrida", "Puzzle", "Desporto", "Festa"];
const jogos = vazia ? [] : [
  { titulo: "Minecraft", genero: "Construção", jogadoresMax: 8, disponivel: true, requisicoes: 14 },
  { titulo: "Mario Kart 8", genero: "Corrida", jogadoresMax: 4, disponivel: false, requisicoes: 21 },
  { titulo: "Tetris", genero: "Puzzle", jogadoresMax: 1, disponivel: true, requisicoes: 3 },
  { titulo: "Rocket League", genero: "Desporto", jogadoresMax: 4, disponivel: true, requisicoes: 9 },
  { titulo: "Among Us", genero: "Festa", jogadoresMax: 15, disponivel: true, requisicoes: 0 },
  { titulo: "Overcooked 2", genero: "Festa", jogadoresMax: 4, disponivel: false, requisicoes: 6 },
  { titulo: "EA Sports FC 25", genero: "Desporto", jogadoresMax: 4, disponivel: true, requisicoes: 14 },
  { titulo: "Portal 2", genero: "Puzzle", jogadoresMax: 2, disponivel: false, requisicoes: 9 },
  { titulo: "Just Dance 2025", genero: "Festa", jogadoresMax: 6, disponivel: true, requisicoes: 6 },
  { titulo: "Stardew Valley", genero: "Construção", jogadoresMax: 4, disponivel: true, requisicoes: 3 },
];
const sugestoes = vazia ? [] : [
  { titulo: "It Takes Two", votos: 7 },
  { titulo: "Hollow Knight", votos: 5 },
  { titulo: "Rayman Legends", votos: 2 },
];
const acessorios = ["Auscultadores", "Cabo HDMI", "Comando azul", "Comando vermelho", "Microfone", "Tapete de dança", "Volante"];

// Um _id com a forma dos do MongoDB, sempre diferente.
let contador = 0;
const novoId = () => `6ae513e90dbc3fc3739b${(0x880c + contador++).toString(16)}`;
for (const documento of [...jogos, ...sugestoes]) documento._id = novoId();

/** Uma recusa: o código e a mensagem que vão na resposta. */
class Recusa extends Error {
  constructor(codigo, mensagem) {
    super(mensagem);
    this.codigo = codigo;
  }
}

/** Lê um inteiro da pesquisa, ou recusa o pedido. */
function inteiro(pesquisa, nome, omissao, minimo, maximo, regra) {
  const valores = pesquisa.getAll(nome);
  if (valores.length === 0) return omissao;
  const numero = Number(valores[0]);
  if (valores.length > 1 || valores[0].trim() === "" || !Number.isInteger(numero) || numero < minimo || numero > maximo) {
    throw new Recusa(400, `O parâmetro ${nome} tem de ser um número inteiro${regra}`);
  }
  return numero;
}

/** Corta uma lista em páginas, na forma do contrato. */
function paginar(lista, nome, pagina, limite) {
  const salto = (pagina - 1) * limite;
  return { pagina, limite, total: lista.length, totalPaginas: Math.ceil(lista.length / limite), [nome]: lista.slice(salto, salto + limite) };
}

/** Lê o corpo, em JSON, e verifica os campos: só os aceites, cada um com o seu tipo. */
async function lerCorpo(req, tipos) {
  let texto = "";
  for await (const parte of req) texto += parte;
  if (!(req.headers["content-type"] ?? "").includes("application/json")) {
    throw new Recusa(400, "O corpo do pedido tem de ser um objeto JSON");
  }
  let corpo;
  try {
    corpo = JSON.parse(texto);
  } catch {
    throw new Recusa(400, "O corpo do pedido não é JSON válido");
  }
  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    throw new Recusa(400, "O corpo do pedido tem de ser um objeto JSON");
  }
  for (const [campo, valor] of Object.entries(corpo)) {
    if (!(campo in tipos)) throw new Recusa(400, `O campo ${campo} não é aceite`);
    const [certo, nome] = tipos[campo];
    if (!certo(valor)) throw new Recusa(400, `O campo ${campo} tem de ser ${nome}`);
  }
  return corpo;
}
const TEXTO = [(valor) => typeof valor === "string", "um texto"];
const INTEIRO = [Number.isInteger, "um número inteiro"];
const BOOLEANO = [(valor) => typeof valor === "boolean", "true ou false"];

/** Verifica um título com as regras do clube, e devolve-o sem os espaços das pontas. */
function tituloCerto(titulo) {
  const limpo = (titulo ?? "").trim();
  if (limpo === "") throw new Recusa(400, "O título é obrigatório");
  if (limpo.length > 50) throw new Recusa(400, "O título tem no máximo 50 carateres");
  if (jogos.some((jogo) => jogo.titulo === limpo)) throw new Recusa(409, `O clube já tem o jogo ${limpo}`);
  return limpo;
}

/** O que cada pedido do contrato faz: devolve o código e o corpo da resposta. */
const rotas = {
  "GET /api/jogos": (pesquisa) => {
    const pagina = inteiro(pesquisa, "pagina", 1, 1, Infinity, ", 1 ou maior");
    const limite = inteiro(pesquisa, "limite", 3, 1, 6, " de 1 a 6");
    const disponivel = pesquisa.get("disponivel");
    if (disponivel !== null && disponivel !== "true" && disponivel !== "false") {
      throw new Recusa(400, "O parâmetro disponivel tem de ser true ou false");
    }
    const lista = jogos
      .filter((jogo) => disponivel === null || String(jogo.disponivel) === disponivel)
      .sort((a, b) => b.requisicoes - a.requisicoes || (a.titulo < b.titulo ? -1 : 1))
      .map(({ _id, titulo, genero, disponivel }) => ({ _id, titulo, genero, disponivel }));
    return [200, paginar(lista, "jogos", pagina, limite)];
  },
  "POST /api/jogos": async (pesquisa, req) => {
    const corpo = await lerCorpo(req, { titulo: TEXTO, genero: TEXTO, jogadoresMax: INTEIRO, disponivel: BOOLEANO });
    const titulo = tituloCerto(corpo.titulo);
    if (!GENEROS.includes(corpo.genero)) throw new Recusa(400, `O género tem de ser um destes: ${GENEROS.join(", ")}`);
    if (!(corpo.jogadoresMax >= 1 && corpo.jogadoresMax <= 16)) throw new Recusa(400, "O número máximo de jogadores vai de 1 a 16");
    if (corpo.disponivel === undefined) throw new Recusa(400, "Falta dizer se o jogo está disponível");
    const jogo = { _id: novoId(), ...corpo, titulo, requisicoes: 0 };
    jogos.push(jogo);
    return [201, jogo];
  },
  "GET /api/sugestoes": () => [200, { sugestoes: [...sugestoes].sort((a, b) => b.votos - a.votos) }],
  "POST /api/sugestoes": async (pesquisa, req) => {
    const corpo = await lerCorpo(req, { titulo: TEXTO });
    const titulo = tituloCerto(corpo.titulo);
    if (sugestoes.some((sugestao) => sugestao.titulo === titulo)) throw new Recusa(409, `Já alguém sugeriu o jogo ${titulo}`);
    const sugestao = { _id: novoId(), titulo, votos: 1 };
    sugestoes.push(sugestao);
    return [201, sugestao];
  },
  "GET /api/acessorios": (pesquisa) => {
    const pagina = inteiro(pesquisa, "pagina", 1, 1, Infinity, ", 1 ou maior");
    return [200, paginar(acessorios.map((nome) => ({ nome })), "acessorios", pagina, 3)];
  },
};

createServer(async (req, res) => {
  const endereco = new URL(req.url, "http://localhost");
  // O CORS, como no middleware do guia.
  const cabecalhos = {
    "Access-Control-Allow-Origin": ORIGEM_DA_PAGINA,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  const responder = (codigo, corpo) => {
    console.log(`${req.method} ${req.url} ${codigo}`);
    res.writeHead(codigo, corpo === undefined ? cabecalhos : { ...cabecalhos, "Content-Type": "application/json; charset=utf-8" });
    res.end(corpo === undefined ? undefined : JSON.stringify(corpo));
  };
  if (req.method === "OPTIONS") {
    responder(204);
    return;
  }
  // A espera deixa ver a página enquanto a resposta não chega.
  const lenta = modo === "trocada" && endereco.searchParams.get("pagina") === "2";
  await new Promise((seguir) => setTimeout(seguir, lenta ? 2000 : 500));
  try {
    const rota = rotas[`${req.method} ${endereco.pathname}`];
    if (!rota) throw new Recusa(404, "Rota não encontrada");
    responder(...(await rota(endereco.searchParams, req)));
  } catch (erro) {
    if (!(erro instanceof Recusa)) console.error(erro);
    responder(erro.codigo ?? 500, { erro: erro instanceof Recusa ? erro.message : "Erro interno do servidor" });
  }
})
  .on("error", (erro) => {
    console.error(erro.code === "EADDRINUSE" ? `A porta ${PORTA} está ocupada: já tens a API ligada noutro terminal?` : erro.message);
    process.exitCode = 1;
  })
  .listen(PORTA, () => console.log(`API do clube em http://localhost:${PORTA}`));
