// src/services/atracoes.service.js: as regras do parque sobre as atrações.
// Recebe valores simples e devolve valores simples. Não sabe nada de HTTP,
// nem de MongoDB: pede as atrações ao repository.
import {
  procurarAtracoes,
  procurarPorId,
  inserirAtracao,
  alterarPorId,
  apagarPorId,
} from "../repositories/atracoes.repository.js";

/**
 * Devolve as atrações que cumprem os filtros recebidos.
 * Os filtros já chegam verificados pelo controller; os que faltam não se aplicam.
 * @param {object} filtros com categoria (texto) e filaMaxima (número), os dois opcionais
 * @returns {Promise<object[]>} as atrações, possivelmente nenhuma
 */
export async function listarAtracoes(filtros) {
  const condicoes = {};
  if (filtros.categoria !== undefined) {
    condicoes.categoria = filtros.categoria;
  }
  if (filtros.filaMaxima !== undefined) {
    // A fila máxima inclui o valor: com 4, entram as atrações com 4 pessoas na fila.
    condicoes.filaAte = filtros.filaMaxima;
  }
  const atracoes = await procurarAtracoes(condicoes);
  return atracoes;
}

/**
 * Procura uma atração pelo _id.
 * @param {string} id um identificador já verificado pelo controller
 * @returns {Promise<object | null>} a atração, ou null se não existir
 */
export async function obterAtracao(id) {
  const atracao = await procurarPorId(id);
  return atracao;
}

/**
 * Regra do parque: uma atração tem a fila longa quando há mais gente à
 * espera do que os lugares de uma volta, e alguém fica para a seguinte.
 * @returns {Promise<object[]>} as atrações com a fila longa, possivelmente nenhuma
 */
export async function atracoesComFilaLonga() {
  const atracoes = await procurarAtracoes({});
  return atracoes.filter((atracao) => atracao.fila > atracao.lugares);
}

/**
 * Cria uma atração nova. As regras de cada campo estão no schema do modelo.
 * @param {object} dados os campos da atração, já com o tipo verificado pelo controller
 * @returns {Promise<object>} a atração criada
 */
export async function criarAtracao(dados) {
  const atracao = await inserirAtracao(dados);
  return atracao;
}

/**
 * Altera os campos recebidos de uma atração.
 * @param {string} id um identificador já verificado pelo controller
 * @param {object} dados os campos a alterar, já com o tipo verificado
 * @returns {Promise<object | null>} a atração alterada, ou null se não existir
 */
export async function alterarAtracao(id, dados) {
  const atracao = await alterarPorId(id, dados);
  return atracao;
}

/**
 * Apaga uma atração, se a regra do parque o deixar.
 * @param {string} id um identificador já verificado pelo controller
 * @returns {Promise<string>} o que aconteceu: "apagada", "nao-existe" ou "tem-fila"
 */
export async function apagarAtracao(id) {
  const atracao = await procurarPorId(id);
  if (atracao === null) {
    return "nao-existe";
  }
  // Regra do parque: uma atração só sai do mapa com a fila vazia. Enquanto
  // houver gente à espera, não se apaga.
  if (atracao.fila > 0) {
    return "tem-fila";
  }
  await apagarPorId(id);
  return "apagada";
}
