// pedidos.js: faz à API os pedidos de um exercício e mostra cada resposta.
// Corre-se com a API ligada noutro terminal: node pedidos.js 4
// Não diz se a resposta está certa: isso vês tu, com a tabela do enunciado.
// Podes acrescentar pedidos teus às listas.
const API = "http://localhost:3005";

const MINECRAFT = "6ae513e90dbc3fc3739b880c";
const MARIO_KART = "6ae513e90dbc3fc3739b880d";
const TETRIS = "6ae513e90dbc3fc3739b880e";
const ROCKET_LEAGUE = "6ae513e90dbc3fc3739b880f";
const NENHUM = "000000000000000000000000";

const FALL_GUYS = { titulo: "Fall Guys", genero: "Festa", jogadoresMax: 4, disponivel: true };

// Cada pedido tem o método, o caminho e, quando o leva, o corpo.
const PEDIDOS = {
  1: [
    ["GET", `/api/jogos/${MINECRAFT}`],
    ["GET", "/api/jogos/minecraft"],
    ["GET", `/api/jogos/${MINECRAFT.toUpperCase()}`],
    ["POST", "/api/jogos", FALL_GUYS],
    ["POST", "/api/jogos", { ...FALL_GUYS, requisicoes: 0 }],
    ["PATCH", `/api/jogos/${TETRIS}`, { jogadoresMax: 0 }],
    ["PATCH", `/api/jogos/${TETRIS}`, { disponivel: "false" }],
    ["DELETE", `/api/jogos/${MARIO_KART}`],
    ["DELETE", `/api/jogos/${TETRIS}`],
    ["GET", `/api/jogos/${TETRIS}`],
  ],
  4: [
    ["GET", `/api/jogos/${MINECRAFT}`],
    ["GET", `/api/jogos/${MINECRAFT.toUpperCase()}`],
    ["GET", "/api/jogos/minecraft"],
    ["GET", "/api/jogos/zzzzzzzzzzzzzzzzzzzzzzzz"],
    ["GET", `/api/jogos/${NENHUM}`],
  ],
  7: [
    ["POST", "/api/jogos", FALL_GUYS],
    ["POST", "/api/jogos", { ...FALL_GUYS, requisicoes: 0 }],
    ["POST", "/api/jogos", { ...FALL_GUYS, _id: "6ae513e90dbc3fc3739b8899" }],
    ["POST", "/api/jogos", { genero: "Festa", jogadoresMax: 4, disponivel: true }],
    ["POST", "/api/jogos", { titulo: "Alien", genero: "Terror", jogadoresMax: 0, disponivel: true }],
    ["POST", "/api/jogos", []],
    ["POST", "/api/jogos"],
    ["POST", "/api/jogos", "isto não é JSON"],
    ["GET", "/api/jogos"],
  ],
  8: [
    ["PATCH", `/api/jogos/${TETRIS}`, { jogadoresMax: 2 }],
    ["PATCH", `/api/jogos/${TETRIS}`, { jogadoresMax: 0 }],
    ["PATCH", `/api/jogos/${TETRIS}`, { requisicoes: 99 }],
    ["PATCH", `/api/jogos/${TETRIS}`, { jogadorMax: 3 }],
    ["PATCH", `/api/jogos/${TETRIS}`, {}],
    ["GET", `/api/jogos/${TETRIS}`],
    ["PATCH", `/api/jogos/${NENHUM}`, { jogadoresMax: 2 }],
    ["PATCH", "/api/jogos/tetris", { jogadoresMax: 2 }],
  ],
  9: [
    ["DELETE", `/api/jogos/${MARIO_KART}`],
    ["GET", `/api/jogos/${MARIO_KART}`],
    ["DELETE", `/api/jogos/${TETRIS}`],
    ["GET", `/api/jogos/${TETRIS}`],
    ["DELETE", `/api/jogos/${TETRIS}`],
    ["DELETE", "/api/jogos/tetris"],
  ],
  12: [
    ["POST", "/api/emprestimos", { jogoId: MINECRAFT, turma: "11.º IG", dias: 7 }],
    ["GET", `/api/jogos/${MINECRAFT}`],
    ["POST", "/api/emprestimos", { jogoId: MINECRAFT, turma: "10.º DS", dias: 3 }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "11.º IG", dias: 20 }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "11.º IG", dias: 0 }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "   ", dias: 7 }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "A turma do 11.º ano de Informática", dias: 7 }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: 11, dias: 7 }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "11.º IG", dias: "7" }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "11.º IG", dias: 2.5 }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "11.º IG" }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "11.º IG", dias: 7, titulo: "Outro" }],
    ["POST", "/api/emprestimos", { jogoId: ROCKET_LEAGUE, turma: "11.º IG", dias: 7, nomeAluno: "Exemplo" }],
    ["GET", `/api/jogos/${ROCKET_LEAGUE}`],
    ["POST", "/api/emprestimos", { jogoId: NENHUM, turma: "11.º IG", dias: 7 }],
    ["POST", "/api/emprestimos", { jogoId: "rocket", turma: "11.º IG", dias: 7 }],
    ["POST", "/api/emprestimos", { turma: "11.º IG", dias: 7 }],
  ],
  // EMPRESTIMO fica no lugar do _id que a API deu ao empréstimo do primeiro pedido.
  13: [
    ["POST", "/api/emprestimos", { jogoId: TETRIS, turma: "10.º DS", dias: 7 }],
    ["GET", "/api/emprestimos/EMPRESTIMO"],
    ["PATCH", "/api/emprestimos/EMPRESTIMO", { dias: 14 }],
    ["PATCH", "/api/emprestimos/EMPRESTIMO", { dias: 15 }],
    ["PATCH", "/api/emprestimos/EMPRESTIMO", { dias: 0 }],
    ["PATCH", "/api/emprestimos/EMPRESTIMO", { dias: "10" }],
    ["PATCH", "/api/emprestimos/EMPRESTIMO", { dias: 2.5 }],
    ["PATCH", "/api/emprestimos/EMPRESTIMO", { dias: 10, turma: "11.º PI" }],
    ["PATCH", "/api/emprestimos/EMPRESTIMO", { dias: 10, jogoId: MINECRAFT }],
    ["PATCH", "/api/emprestimos/EMPRESTIMO", {}],
    ["GET", "/api/emprestimos/EMPRESTIMO"],
    ["GET", `/api/emprestimos/${NENHUM}`],
    ["PATCH", `/api/emprestimos/${NENHUM}`, { dias: 10 }],
    ["GET", "/api/emprestimos/tetris"],
    ["PATCH", "/api/emprestimos/tetris", { dias: 10 }],
  ],
  "desafio-1": [
    ["POST", "/api/jogos", { ...FALL_GUYS, titulo: "Tetris" }],
    ["POST", "/api/jogos", { ...FALL_GUYS, titulo: "  Tetris  " }],
    ["PATCH", `/api/jogos/${MINECRAFT}`, { titulo: "Tetris" }],
    ["PATCH", `/api/jogos/${TETRIS}`, { titulo: "Tetris", jogadoresMax: 2 }],
    ["PATCH", `/api/jogos/${TETRIS.toUpperCase()}`, { titulo: "Tetris" }],
    ["POST", "/api/jogos", FALL_GUYS],
  ],
  // Os dois pedidos do desafio 2 partem ao mesmo tempo.
  "desafio-2": [
    ["POST", "/api/emprestimos", { jogoId: MINECRAFT, turma: "11.º IG", dias: 7 }],
    ["POST", "/api/emprestimos", { jogoId: MINECRAFT, turma: "10.º DS", dias: 3 }],
  ],
};

/**
 * Faz um pedido à API e escreve no terminal o pedido e, por baixo, a resposta.
 * @param {string} metodo o método HTTP
 * @param {string} caminho o caminho do pedido
 * @param {unknown} [corpo] o corpo; um texto segue tal como está, e o resto segue em JSON
 * @returns {Promise<string | undefined>} o _id que veio na resposta, se vier algum
 */
async function pedir(metodo, caminho, corpo) {
  // Se o controller se esquecer de responder, desiste ao fim de quatro segundos.
  const opcoes = { method: metodo, signal: AbortSignal.timeout(4000) };
  if (corpo !== undefined) {
    opcoes.headers = { "Content-Type": "application/json" };
    opcoes.body = typeof corpo === "string" ? corpo : JSON.stringify(corpo);
  }
  const pedido = `${metodo} ${caminho} ${opcoes.body ?? ""}`;
  try {
    const resposta = await fetch(API + caminho, opcoes);
    // Uma lista escreve-se com um jogo por linha, para se ler melhor.
    const texto = (await resposta.text()).replaceAll("},{", "},\n        {");
    console.log(`${pedido}\n   ${resposta.status} ${texto}`);
    return texto.match(/"_id":"(\w+)"/)?.[1];
  } catch (erro) {
    console.log(pedido);
    if (erro.name === "TimeoutError") {
      console.log("   sem resposta em quatro segundos: o controller chegou a responder?");
      return;
    }
    console.error("A API não está a responder. Liga-a noutro terminal, com npm run dev, ou lê o erro que lá está.");
    process.exit(1);
  }
}

const escolhido = process.argv[2];
const lista = PEDIDOS[escolhido];
if (lista === undefined) {
  console.error(`Diz que exercício queres, no fim do comando: ${Object.keys(PEDIDOS).join(", ")}`);
} else if (escolhido === "desafio-2") {
  await Promise.all(lista.map((pedido) => pedir(...pedido)));
} else {
  let emprestimo;
  for (const [metodo, caminho, corpo] of lista) {
    const precisa = caminho.includes("EMPRESTIMO");
    if (precisa && emprestimo === undefined) {
      console.log("O primeiro pedido não criou o empréstimo, e os outros precisam dele. Se o Tetris já estava emprestado ou foi apagado, guarda um ficheiro da pasta src, para a base voltar ao princípio.");
      break;
    }
    const id = await pedir(metodo, caminho.replace("EMPRESTIMO", emprestimo), corpo);
    emprestimo ??= id;
  }
}
