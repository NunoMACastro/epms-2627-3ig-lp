// src/api.js: o cliente da API do jogo, o único ficheiro do editor que faz pedidos.
// Os componentes chamam estas funções e recebem os dados, ou um erro com a
// mensagem para mostrar. Não sabem o endereço da API nem os códigos de estado.

// O endereço da API, escrito num só sítio. Não é um segredo: o separador "Rede"
// do browser mostra-o. A cadeia de ligação ao Atlas nunca entra no editor.
const ENDERECO_DA_API = "http://localhost:3000";

/**
 * Faz um pedido à API e devolve o corpo da resposta.
 * @param {string} caminho o caminho do pedido, como "/api/cenas?pagina=2"
 * @param {object} [opcoes] as opções do fetch: o método, os cabeçalhos e o corpo; sem elas, é um GET
 * @returns {Promise<object>} o corpo da resposta, já como objeto
 * @throws {Error} quando a API não responde, ou responde com um erro; a mensagem é para quem usa o editor
 */
async function pedir(caminho, opcoes) {
  let resposta;
  try {
    resposta = await fetch(ENDERECO_DA_API + caminho, opcoes);
  } catch {
    // O fetch só falha quando não chega resposta nenhuma: o jogo está parado,
    // a rede caiu ou o browser bloqueou a resposta. O catch não tem parênteses
    // porque o erro não se usa: a mensagem do browser, "Failed to fetch", não
    // diria nada a quem edita, e por isso lança-se outra.
    throw new Error("Não foi possível falar com o jogo. Confirma que está ligado.");
  }
  const corpo = await resposta.json();
  // Um 400 ou um 409 também são respostas, e com eles o fetch não falha.
  // O resposta.ok só é true nos códigos 2xx, e o contrato põe a razão de um
  // erro em corpo.erro.
  if (!resposta.ok) {
    throw new Error(corpo.erro);
  }
  return corpo;
}

/**
 * Pede uma página da lista das cenas.
 * @param {number} numero o número da página, de 1 para cima
 * @returns {Promise<object>} a página, na forma do contrato: { pagina, limite, total, totalPaginas, cenas }
 * @throws {Error} quando a API não responde, ou recusa o pedido
 */
export async function listarCenas(numero) {
  const pagina = await pedir(`/api/cenas?pagina=${numero}`);
  return pagina;
}

/**
 * Cria uma cena nova.
 * @param {object} cena os campos da cena, na forma do contrato: codigo, titulo, texto, final e escolhas
 * @returns {Promise<object>} a cena criada, como a API a guardou
 * @throws {Error} quando a API não responde, ou recusa a cena, com a mensagem dela
 */
export async function criarCena(cena) {
  const criada = await pedir("/api/cenas", {
    method: "POST",
    // Sem este cabeçalho, o express.json() não lê o corpo, e a API responde
    // que o corpo do pedido tem de ser um objeto JSON.
    headers: { "Content-Type": "application/json" },
    // O fetch envia texto: o JSON.stringify transforma o objeto em JSON.
    body: JSON.stringify(cena),
  });
  return criada;
}
