// src/repositories/atracoes.repository.js: o acesso às atrações na base de dados.
// Das camadas da API, é a única que usa o modelo Atracao e que escreve filtros
// na linguagem do MongoDB, como o $lte, a ordenação e a página. Recebe valores
// já verificados.
import { Atracao } from "../models/atracao.model.js";

// A projeção da lista: quem gere o parque quer ver o nome, a categoria e a
// fila. Os lugares e o preço ficam para o pedido de uma atração.
// O _id vem sempre, a não ser que se esconda, e a lista precisa dele: é por
// ele que se pede uma atração.
const CAMPOS_DA_LISTA = { nome: 1, categoria: 1, fila: 1 };

// A ordem da lista: por categoria. Há várias atrações da mesma categoria, e
// entre elas a base não garante ordem nenhuma. O _id, que nunca se repete,
// desempata.
const ORDEM_DA_LISTA = { categoria: 1, _id: 1 };

/**
 * Constrói o filtro do MongoDB a partir das condições de uma pesquisa.
 * @param {object} condicoes com categoria (texto), filaAte (número) e semFila
 *   (booleano), todos opcionais e já verificados
 * @returns {object} o filtro, vazio quando não há condições
 */
function construirFiltro(condicoes) {
  // O filtro é o mesmo que escreverias na barra do Atlas, construído aqui a
  // partir das condições. Nenhum valor do pedido entra nele sem ter sido verificado.
  const filtro = {};
  if (condicoes.categoria !== undefined) {
    filtro.categoria = condicoes.categoria;
  }
  // As condições da fila juntam-se num só objeto, como o intervalo de preços
  // do tema 02: { $gt: 0, $lte: 4 } quer dizer "mais de 0 e até 4".
  const fila = {};
  if (condicoes.filaAte !== undefined) {
    fila.$lte = condicoes.filaAte;
  }
  if (condicoes.semFila === true) {
    fila.$eq = 0;
  } else if (condicoes.semFila === false) {
    fila.$gt = 0;
  }
  if (Object.keys(fila).length > 0) {
    filtro.fila = fila;
  }
  return filtro;
}

/**
 * Procura as atrações que cumprem as condições recebidas, com todos os campos.
 * As condições que faltam não se aplicam; sem nenhuma, vêm todas as atrações.
 * @param {object} condicoes com categoria, filaAte e semFila, todos opcionais
 * @returns {Promise<object[]>} as atrações encontradas, possivelmente nenhuma
 */
export async function procurarAtracoes(condicoes) {
  const atracoes = await Atracao.find(construirFiltro(condicoes));
  return atracoes;
}

/**
 * Procura uma página da lista das atrações que cumprem as condições.
 * @param {object} condicoes com categoria, filaAte e semFila, todos opcionais e já verificados
 * @param {number} salto quantas atrações saltar, a contar do início da lista
 * @param {number} limite quantas atrações devolver, no máximo
 * @returns {Promise<object[]>} as atrações da página, só com os campos da lista, possivelmente nenhuma
 */
export async function procurarPagina(condicoes, salto, limite) {
  const filtro = construirFiltro(condicoes);
  // Como na barra do Atlas, primeiro ordena-se, depois salta-se e só no fim
  // se limita, seja qual for a ordem por que se escrevem.
  const atracoes = await Atracao.find(filtro, CAMPOS_DA_LISTA).sort(ORDEM_DA_LISTA).skip(salto).limit(limite);
  return atracoes;
}

/**
 * Conta as atrações que cumprem as condições, em todas as páginas.
 * @param {object} condicoes com categoria, filaAte e semFila, todos opcionais e já verificados
 * @returns {Promise<number>} quantas atrações há, possivelmente 0
 */
export async function contarAtracoes(condicoes) {
  const total = await Atracao.countDocuments(construirFiltro(condicoes));
  return total;
}

/**
 * Procura uma atração pelo _id.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado pelo controller
 * @returns {Promise<object | null>} a atração, ou null se não existir
 */
export async function procurarPorId(id) {
  // O findById devolve o documento, ou null quando nenhum tem este _id.
  const atracao = await Atracao.findById(id);
  return atracao;
}

/**
 * Insere uma atração nova. O schema verifica as regras de cada campo antes de
 * inserir; se alguma falhar, a promessa é rejeitada com um ValidationError.
 * @param {object} dados os campos da atração, só os da lista do controller
 * @returns {Promise<object>} a atração inserida, já com o _id que o MongoDB lhe deu
 */
export async function inserirAtracao(dados) {
  const atracao = await Atracao.create(dados);
  return atracao;
}

/**
 * Altera os campos recebidos de uma atração, e deixa os outros como estão.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado
 * @param {object} dados os campos a alterar, só os da lista do controller
 * @returns {Promise<object | null>} a atração depois da alteração, ou null se não existir
 */
export async function alterarPorId(id, dados) {
  // Sem as duas opções, o findByIdAndUpdate devolvia a atração como estava
  // antes da alteração, e não verificava as regras do schema, que por omissão
  // só correm quando um documento é criado.
  const atracao = await Atracao.findByIdAndUpdate(id, dados, {
    returnDocument: "after",
    runValidators: true,
  });
  return atracao;
}

/**
 * Apaga uma atração.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado
 * @returns {Promise<void>} cumprida quando a atração foi apagada
 */
export async function apagarPorId(id) {
  await Atracao.findByIdAndDelete(id);
}
