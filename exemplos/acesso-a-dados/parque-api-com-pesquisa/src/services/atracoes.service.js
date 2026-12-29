// src/services/atracoes.service.js: as regras do parque sobre as atrações.
// Recebe valores simples e devolve valores simples. Não sabe nada de HTTP,
// nem de MongoDB: pede as atrações ao repository.
import {
  procurarAtracoes,
  procurarPagina,
  contarAtracoes,
  procurarPorId,
  inserirAtracao,
  alterarPorId,
  apagarPorId,
} from "../repositories/atracoes.repository.js";

/**
 * Devolve uma página da lista das atrações, com as que cumprem os filtros.
 * @param {object} pesquisa a pagina e o limite, inteiros já verificados pelo controller,
 *   e os filtros opcionais categoria (texto), filaMaxima (número) e semFila (booleano)
 * @returns {Promise<object>} { pagina, limite, total, totalPaginas, atracoes }, a forma do contrato
 */
export async function pesquisarAtracoes(pesquisa) {
  const condicoes = {};
  if (pesquisa.categoria !== undefined) {
    condicoes.categoria = pesquisa.categoria;
  }
  if (pesquisa.filaMaxima !== undefined) {
    // A fila máxima inclui o valor: com 4, entram as atrações com 4 pessoas na fila.
    condicoes.filaAte = pesquisa.filaMaxima;
  }
  if (pesquisa.semFila !== undefined) {
    condicoes.semFila = pesquisa.semFila;
  }
  // A página 1 salta 0 atrações, a página 2 salta as da página 1, e assim por diante.
  const salto = (pesquisa.pagina - 1) * pesquisa.limite;
  const atracoes = await procurarPagina(condicoes, salto, pesquisa.limite);
  const total = await contarAtracoes(condicoes);
  return {
    pagina: pesquisa.pagina,
    limite: pesquisa.limite,
    total: total,
    // O Math.ceil arredonda para cima: 8 atrações, 3 por página, dão 3 páginas,
    // e a última tem só duas. Sem atrações, dá 0 páginas.
    totalPaginas: Math.ceil(total / pesquisa.limite),
    atracoes: atracoes,
  };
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
