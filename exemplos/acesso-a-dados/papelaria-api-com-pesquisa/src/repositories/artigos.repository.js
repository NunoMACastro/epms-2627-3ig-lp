// src/repositories/artigos.repository.js: o acesso aos artigos na base de dados.
// Das camadas da API, é a única que usa o modelo Artigo e que escreve filtros
// na linguagem do MongoDB, como o $lte, a ordenação e a página. Recebe valores
// já verificados.
import { Artigo } from "../models/artigo.model.js";

// A projeção da lista: quem repõe as prateleiras precisa do nome, da categoria
// e do stock. O preço e o stock mínimo ficam para o pedido de um artigo.
// O _id vem sempre, a não ser que se esconda, e a lista precisa dele: é por
// ele que se pede um artigo.
const CAMPOS_DA_LISTA = { nome: 1, categoria: 1, stock: 1 };

// A ordem da lista: por categoria. Há vários artigos da mesma categoria, e
// entre eles a base não garante ordem nenhuma. O _id, que nunca se repete,
// desempata.
const ORDEM_DA_LISTA = { categoria: 1, _id: 1 };

/**
 * Constrói o filtro do MongoDB a partir das condições de uma pesquisa.
 * @param {object} condicoes com categoria (texto), stockAte (número) e esgotado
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
  // As condições do stock juntam-se num só objeto, como o intervalo de preços
  // do tema 02: { $gt: 0, $lte: 4 } quer dizer "mais de 0 e até 4".
  const stock = {};
  if (condicoes.stockAte !== undefined) {
    stock.$lte = condicoes.stockAte;
  }
  if (condicoes.esgotado === true) {
    stock.$eq = 0;
  } else if (condicoes.esgotado === false) {
    stock.$gt = 0;
  }
  if (Object.keys(stock).length > 0) {
    filtro.stock = stock;
  }
  return filtro;
}

/**
 * Procura os artigos que cumprem as condições recebidas, com todos os campos.
 * As condições que faltam não se aplicam; sem nenhuma, vêm todos os artigos.
 * @param {object} condicoes com categoria, stockAte e esgotado, todos opcionais
 * @returns {Promise<object[]>} os artigos encontrados, possivelmente nenhum
 */
export async function procurarArtigos(condicoes) {
  const artigos = await Artigo.find(construirFiltro(condicoes));
  return artigos;
}

/**
 * Procura uma página da lista dos artigos que cumprem as condições.
 * @param {object} condicoes com categoria, stockAte e esgotado, todos opcionais e já verificados
 * @param {number} salto quantos artigos saltar, a contar do início da lista
 * @param {number} limite quantos artigos devolver, no máximo
 * @returns {Promise<object[]>} os artigos da página, só com os campos da lista, possivelmente nenhum
 */
export async function procurarPagina(condicoes, salto, limite) {
  const filtro = construirFiltro(condicoes);
  // Como na barra do Atlas, primeiro ordena-se, depois salta-se e só no fim
  // se limita, seja qual for a ordem por que se escrevem.
  const artigos = await Artigo.find(filtro, CAMPOS_DA_LISTA).sort(ORDEM_DA_LISTA).skip(salto).limit(limite);
  return artigos;
}

/**
 * Conta os artigos que cumprem as condições, em todas as páginas.
 * @param {object} condicoes com categoria, stockAte e esgotado, todos opcionais e já verificados
 * @returns {Promise<number>} quantos artigos há, possivelmente 0
 */
export async function contarArtigos(condicoes) {
  const total = await Artigo.countDocuments(construirFiltro(condicoes));
  return total;
}

/**
 * Procura um artigo pelo _id.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado pelo controller
 * @returns {Promise<object | null>} o artigo, ou null se não existir
 */
export async function procurarPorId(id) {
  // O findById devolve o documento, ou null quando nenhum tem este _id.
  const artigo = await Artigo.findById(id);
  return artigo;
}

/**
 * Insere um artigo novo. O schema verifica as regras de cada campo antes de
 * inserir; se alguma falhar, a promessa é rejeitada com um ValidationError.
 * @param {object} dados os campos do artigo, só os da lista do controller
 * @returns {Promise<object>} o artigo inserido, já com o _id que o MongoDB lhe deu
 */
export async function inserirArtigo(dados) {
  const artigo = await Artigo.create(dados);
  return artigo;
}

/**
 * Altera os campos recebidos de um artigo, e deixa os outros como estão.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado
 * @param {object} dados os campos a alterar, só os da lista do controller
 * @returns {Promise<object | null>} o artigo depois da alteração, ou null se não existir
 */
export async function alterarPorId(id, dados) {
  // Sem as duas opções, o findByIdAndUpdate devolvia o artigo como estava
  // antes da alteração, e não verificava as regras do schema, que por omissão
  // só correm quando um documento é criado.
  const artigo = await Artigo.findByIdAndUpdate(id, dados, {
    returnDocument: "after",
    runValidators: true,
  });
  return artigo;
}

/**
 * Apaga um artigo.
 * @param {string} id um identificador com a forma de um ObjectId, já verificado
 * @returns {Promise<void>} cumprida quando o artigo foi apagado
 */
export async function apagarPorId(id) {
  await Artigo.findByIdAndDelete(id);
}
