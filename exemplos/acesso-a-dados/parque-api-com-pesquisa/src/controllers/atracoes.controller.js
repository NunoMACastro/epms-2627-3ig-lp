// src/controllers/atracoes.controller.js: a ponte entre o HTTP e o service.
// Lê e verifica o que vem no pedido, chama o service e escolhe o código
// e o corpo da resposta, sempre em JSON, como diz o contrato da API.
import {
  pesquisarAtracoes,
  obterAtracao,
  atracoesComFilaLonga,
  criarAtracao,
  alterarAtracao,
  apagarAtracao,
} from "../services/atracoes.service.js";
import { CATEGORIAS } from "../categorias.js";

// Os campos que o corpo de um pedido pode trazer, para criar ou alterar uma
// atração. É uma lista fechada: um campo que não esteja aqui é recusado.
const CAMPOS_DE_TEXTO = ["nome", "categoria"];
const CAMPOS_INTEIROS = ["fila", "lugares", "precoCentimos"];

// Os limites da paginação, do contrato. Sem o máximo, um pedido com
// ?limite=100000 obrigava a base a devolver as atrações todas de uma vez.
const LIMITE_POR_OMISSAO = 4;
const LIMITE_MAXIMO = 20;

/**
 * Converte um texto num inteiro, ou devolve null se o texto não for um inteiro.
 * @param {string} texto o valor tal como chegou no pedido
 * @returns {number | null}
 */
function paraInteiro(texto) {
  // Number("") e Number("  ") dão 0, e não NaN. Sem esta verificação,
  // ?filaMaxima= (o parâmetro sem valor) seria tratado como ?filaMaxima=0.
  // Um parâmetro repetido, como ?filaMaxima=1&filaMaxima=2, chega como
  // um array, que não é texto: também não é um inteiro.
  if (typeof texto !== "string" || texto.trim() === "") {
    return null;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) ? numero : null;
}

/**
 * Diz se um texto tem a forma de um identificador do MongoDB, um ObjectId
 * escrito em texto: 24 carateres, cada um de 0 a 9 ou de a a f.
 * Não diz se a atração existe; isso só a base de dados sabe.
 * @param {string} texto o valor tal como chegou no caminho do pedido
 * @returns {boolean}
 */
function eIdentificador(texto) {
  if (typeof texto !== "string" || texto.length !== 24) {
    return false;
  }
  for (const carater of texto.toLowerCase()) {
    if (!"0123456789abcdef".includes(carater)) {
      return false;
    }
  }
  return true;
}

/**
 * Lê do corpo do pedido os campos de uma atração: só os da lista, cada um com o tipo certo.
 * Não verifica os valores, como o mínimo ou as categorias: essas são regras do
 * parque, e quem as verifica é o schema do modelo.
 * @param {unknown} corpo o req.body, tal como o express.json() o deixou
 * @returns {object} { erro } com a mensagem do primeiro problema, ou { dados } com os campos lidos
 */
function lerCamposDaAtracao(corpo) {
  // Sem corpo em JSON, o req.body fica undefined.
  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    return { erro: "O corpo do pedido tem de ser um objeto JSON" };
  }
  // O objeto dados recebe só os campos da lista, copiados um a um.
  // O req.body nunca segue inteiro para o service.
  const dados = {};
  for (const campo of Object.keys(corpo)) {
    const valor = corpo[campo];
    if (CAMPOS_DE_TEXTO.includes(campo)) {
      // Um objeto no lugar de um texto, como { "$ne": null }, é recusado aqui.
      // Se chegasse a um filtro, seria lido como um operador do MongoDB.
      if (typeof valor !== "string") {
        return { erro: `O campo ${campo} tem de ser um texto` };
      }
    } else if (CAMPOS_INTEIROS.includes(campo)) {
      if (!Number.isInteger(valor)) {
        return { erro: `O campo ${campo} tem de ser um número inteiro` };
      }
    } else {
      return { erro: `O campo ${campo} não é aceite` };
    }
    dados[campo] = valor;
  }
  return { dados: dados };
}

/**
 * Lê os parâmetros de pesquisa da lista das atrações: só os do contrato,
 * cada um convertido para o seu tipo e verificado contra os seus limites.
 * Os parâmetros que o contrato não prevê ficam de fora, sem erro.
 * @param {object} query o req.query, com cada valor em texto, ou num array se vier repetido
 * @returns {object} { erro } com a mensagem do primeiro problema, ou { pesquisa } com os valores lidos
 */
function lerPesquisa(query) {
  // No Express 5, o req.query não se reatribui. Os valores verificados vão
  // para um objeto próprio, que já começa com a página e o limite por omissão.
  const pesquisa = { pagina: 1, limite: LIMITE_POR_OMISSAO };

  if (query.categoria !== undefined) {
    // O includes só dá true para um dos textos da lista. Um texto vazio, uma
    // categoria escrita de outra maneira ou um array (o parâmetro repetido)
    // ficam todos de fora.
    if (!CATEGORIAS.includes(query.categoria)) {
      return { erro: `O parâmetro categoria tem de ser uma destas: ${CATEGORIAS.join(", ")}` };
    }
    pesquisa.categoria = query.categoria;
  }

  if (query.filaMaxima !== undefined) {
    const filaMaxima = paraInteiro(query.filaMaxima);
    if (filaMaxima === null || filaMaxima < 0) {
      return { erro: "O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior" };
    }
    pesquisa.filaMaxima = filaMaxima;
  }

  if (query.semFila !== undefined) {
    // Nos parâmetros de pesquisa tudo chega em texto: "true" e "false" passam a booleano
    // aqui. Qualquer outro valor, como "sim", "" ou um array, é recusado.
    if (query.semFila === "true") {
      pesquisa.semFila = true;
    } else if (query.semFila === "false") {
      pesquisa.semFila = false;
    } else {
      return { erro: "O parâmetro semFila tem de ser true ou false" };
    }
  }

  if (query.pagina !== undefined) {
    const pagina = paraInteiro(query.pagina);
    if (pagina === null || pagina < 1) {
      return { erro: "O parâmetro pagina tem de ser um número inteiro, 1 ou maior" };
    }
    pesquisa.pagina = pagina;
  }

  if (query.limite !== undefined) {
    const limite = paraInteiro(query.limite);
    if (limite === null || limite < 1 || limite > LIMITE_MAXIMO) {
      return { erro: `O parâmetro limite tem de ser um número inteiro de 1 a ${LIMITE_MAXIMO}` };
    }
    pesquisa.limite = limite;
  }

  return { pesquisa: pesquisa };
}

/** GET /api/atracoes, com os parâmetros opcionais ?categoria=, ?filaMaxima=, ?semFila=, ?pagina= e ?limite= */
export async function listar(req, res) {
  const leitura = lerPesquisa(req.query);
  if (leitura.erro) {
    res.status(400).json({ erro: leitura.erro });
    return;
  }
  const resultado = await pesquisarAtracoes(leitura.pesquisa);
  res.json(resultado);
}

/** GET /api/atracoes/filas-longas */
export async function filasLongas(req, res) {
  const atracoes = await atracoesComFilaLonga();
  res.json(atracoes);
}

/** GET /api/atracoes/:id */
export async function obter(req, res) {
  const id = req.params.id;
  if (!eIdentificador(id)) {
    res.status(400).json({ erro: "O identificador da atração tem de ter 24 carateres, de 0 a 9 e de a a f" });
    return;
  }
  const atracao = await obterAtracao(id);
  if (atracao === null) {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  res.json(atracao);
}

/** POST /api/atracoes, com a atração nova no corpo, em JSON */
export async function criar(req, res) {
  const leitura = lerCamposDaAtracao(req.body);
  if (leitura.erro) {
    res.status(400).json({ erro: leitura.erro });
    return;
  }
  // Se uma regra do schema falhar, o criarAtracao rejeita a promessa, e o
  // Express passa o erro ao middleware de erros, no server.js, que responde 400.
  const atracao = await criarAtracao(leitura.dados);
  res.status(201).json(atracao);
}

/** PATCH /api/atracoes/:id, com os campos a alterar no corpo, em JSON */
export async function alterar(req, res) {
  const id = req.params.id;
  if (!eIdentificador(id)) {
    res.status(400).json({ erro: "O identificador da atração tem de ter 24 carateres, de 0 a 9 e de a a f" });
    return;
  }
  const leitura = lerCamposDaAtracao(req.body);
  if (leitura.erro) {
    res.status(400).json({ erro: leitura.erro });
    return;
  }
  if (Object.keys(leitura.dados).length === 0) {
    res.status(400).json({ erro: "O pedido não traz nenhum campo para alterar" });
    return;
  }
  const atracao = await alterarAtracao(id, leitura.dados);
  if (atracao === null) {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  res.json(atracao);
}

/** DELETE /api/atracoes/:id */
export async function apagar(req, res) {
  const id = req.params.id;
  if (!eIdentificador(id)) {
    res.status(400).json({ erro: "O identificador da atração tem de ter 24 carateres, de 0 a 9 e de a a f" });
    return;
  }
  const resultado = await apagarAtracao(id);
  if (resultado === "nao-existe") {
    res.status(404).json({ erro: `Não existe a atração ${id}` });
    return;
  }
  if (resultado === "tem-fila") {
    res.status(409).json({ erro: "Não se pode apagar uma atração que ainda tem gente na fila" });
    return;
  }
  // 204: a atração foi apagada, e a resposta não tem corpo.
  res.status(204).end();
}
