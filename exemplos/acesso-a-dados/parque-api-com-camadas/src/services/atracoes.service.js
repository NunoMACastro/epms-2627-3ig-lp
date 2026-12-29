// src/services/atracoes.service.js: as regras do parque sobre as atrações.
// Recebe valores simples e devolve valores simples. Não sabe nada de HTTP:
// não usa req nem res, e por isso pode ser usado e testado sem servidor.
import { atracoes } from "../dados/atracoes.dados.js";

/**
 * Devolve as atrações que cumprem os filtros recebidos.
 * Os filtros já chegam verificados pelo controller; os que faltam não se aplicam.
 * @param {object} filtros com categoria (texto) e filaMaxima (número), os dois opcionais
 * @returns {object[]} as atrações, possivelmente nenhuma
 */
export function listarAtracoes(filtros) {
  let resultado = atracoes;
  if (filtros.categoria !== undefined) {
    resultado = resultado.filter((atracao) => atracao.categoria === filtros.categoria);
  }
  if (filtros.filaMaxima !== undefined) {
    resultado = resultado.filter((atracao) => atracao.fila <= filtros.filaMaxima);
  }
  return resultado;
}

/**
 * Procura uma atração pelo id.
 * @param {number} id um inteiro positivo, já verificado pelo controller
 * @returns {object | null} a atração, ou null se não existir
 */
export function obterAtracao(id) {
  const atracao = atracoes.find((atracao) => atracao.id === id);
  if (!atracao) {
    return null;
  }
  return atracao;
}

/**
 * Regra do parque: uma atração tem a fila longa quando há mais gente à
 * espera do que os lugares de uma volta, e alguém fica para a seguinte.
 * @returns {object[]} as atrações com a fila longa, possivelmente nenhuma
 */
export function atracoesComFilaLonga() {
  return atracoes.filter((atracao) => atracao.fila > atracao.lugares);
}
