// src/repositories/atracoes.repository.js: o acesso às atrações na base de dados.
// Das camadas da API, é a única que usa o modelo Atracao e que escreve filtros
// na linguagem do MongoDB, como o $lte. Recebe valores já verificados.
import { Atracao } from "../models/atracao.model.js";

/**
 * Procura as atrações que cumprem as condições recebidas.
 * As condições que faltam não se aplicam; sem nenhuma, vêm todas as atrações.
 * @param {object} condicoes com categoria (texto) e filaAte (número), os dois opcionais
 * @returns {Promise<object[]>} as atrações encontradas, possivelmente nenhuma
 */
export async function procurarAtracoes(condicoes) {
  // O filtro é o mesmo que escreverias na barra do Atlas, construído aqui a
  // partir das condições. Nenhum valor do pedido entra nele sem ter sido verificado.
  const filtro = {};
  if (condicoes.categoria !== undefined) {
    filtro.categoria = condicoes.categoria;
  }
  if (condicoes.filaAte !== undefined) {
    filtro.fila = { $lte: condicoes.filaAte };
  }
  const atracoes = await Atracao.find(filtro);
  return atracoes;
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
