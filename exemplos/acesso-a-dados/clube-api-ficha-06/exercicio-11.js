// exercicio-11.js: outra lista do clube, a dos acessórios, com quatro erros.
// O contrato é o de uma página, como o dos jogos: os acessórios vêm por nome,
// de A a Z, três por página, e o limite vai de 1 a 6. O parâmetro tipo escolhe
// só os acessórios desse tipo. Não há dois acessórios com o mesmo nome.
// Corre-se com: node exercicio-11.js
import { criarModelo } from "./src/imitacao/modelo.js";

const Acessorio = criarModelo("Acessorio", { nome: String, tipo: String }, [
  { nome: "Volante", tipo: "Comando" },
  { nome: "Microfone", tipo: "Som" },
  { nome: "Comando azul", tipo: "Comando" },
  { nome: "Tapete de dança", tipo: "Comando" },
  { nome: "Auscultadores", tipo: "Som" },
  { nome: "Cabo HDMI", tipo: "Imagem" },
  { nome: "Comando vermelho", tipo: "Comando" },
]);

const LIMITE_POR_OMISSAO = 3;
const LIMITE_MAXIMO = 6;

/**
 * Lê o limite de um pedido.
 * @param {object} query com o limite em texto, se vier
 * @returns {object} { erro } com a mensagem, ou { limite } com o número
 */
function lerLimite(query) {
  if (query.limite === undefined) {
    return { limite: LIMITE_POR_OMISSAO };
  }
  const limite = Number(query.limite);
  if (!Number.isInteger(limite) || limite < 1 || limite >= LIMITE_MAXIMO) {
    return { erro: `O parâmetro limite tem de ser um número inteiro de 1 a ${LIMITE_MAXIMO}` };
  }
  return { limite: limite };
}

/**
 * Constrói o filtro do MongoDB. Está certo.
 * @param {object} criterios com o tipo, opcional e já verificado
 * @returns {object} o filtro, vazio quando não há critérios
 */
function construirFiltro(criterios) {
  const filtro = {};
  if (criterios.tipo !== undefined) {
    filtro.tipo = criterios.tipo;
  }
  return filtro;
}

/**
 * Conta os acessórios que cumprem os critérios, em todas as páginas.
 * @param {object} criterios com o tipo, opcional e já verificado
 * @returns {Promise<number>} quantos acessórios há, possivelmente 0
 */
async function contarAcessorios(criterios) {
  const total = await Acessorio.countDocuments({});
  return total;
}

/**
 * Devolve uma página da lista dos acessórios.
 * @param {object} pesquisa a pagina e o limite, inteiros, e o tipo, opcional
 * @returns {Promise<object>} { pagina, limite, total, totalPaginas, acessorios }
 */
async function pesquisarAcessorios(pesquisa) {
  const criterios = { tipo: pesquisa.tipo };
  const salto = pesquisa.pagina * pesquisa.limite;
  const acessorios = await Acessorio.find(construirFiltro(criterios), { _id: 0, nome: 1 })
    .sort({ nome: 1 })
    .skip(salto)
    .limit(pesquisa.limite);
  const total = await contarAcessorios(criterios);
  return {
    pagina: pesquisa.pagina,
    limite: pesquisa.limite,
    total: total,
    totalPaginas: Math.floor(total / pesquisa.limite),
    acessorios: acessorios,
  };
}

// Os casos: cada um é o que um pedido podia trazer, com a página já convertida.
const casos = [
  { pagina: 1 },
  { pagina: 3 },
  { pagina: 1, limite: "6" },
  { pagina: 1, limite: "7" },
  { pagina: 1, limite: "2", tipo: "Som" },
];

for (const caso of casos) {
  const leitura = lerLimite(caso);
  const resposta = leitura.erro
    ? leitura
    : await pesquisarAcessorios({ pagina: caso.pagina, limite: leitura.limite, tipo: caso.tipo });
  console.log(JSON.stringify(caso), "dá", JSON.stringify(resposta));
}
