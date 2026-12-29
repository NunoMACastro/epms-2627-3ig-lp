// src/api-clube.js: o cliente da API do clube, o único ficheiro da página que faz pedidos.
const ENDERECO_DA_API = "http://localhost:3006";

/**
 * Faz um pedido à API e devolve o corpo da resposta.
 * @param {string} caminho o caminho do pedido, a começar por /api
 * @param {object} [opcoes] as opções do fetch: o método, os cabeçalhos e o corpo; sem elas, é um GET
 * @returns {Promise<object>} o corpo da resposta, já como objeto
 * @throws {Error} quando a API não responde, ou responde com um erro; a mensagem é para mostrar na página
 */
async function pedir(caminho, opcoes) {
  let resposta;
  try {
    resposta = await fetch(ENDERECO_DA_API + caminho, opcoes);
  } catch {
    throw new Error("Não foi possível falar com o clube. Tenta outra vez daqui a pouco.");
  }
  const corpo = await resposta.json();
  if (!resposta.ok) {
    throw new Error(corpo.erro);
  }
  return corpo;
}

// As funções que os componentes usam ficam daqui para baixo, uma por pedido do contrato.
