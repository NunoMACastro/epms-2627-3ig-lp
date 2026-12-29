// src/controllers/atracoes.controller.js: a ponte entre o HTTP e o service.
// Lê e verifica o que vem no pedido, chama o service e escolhe o código
// e o corpo da resposta, sempre em JSON, como diz o contrato da API.
import {
  listarAtracoes,
  obterAtracao,
  atracoesComFilaLonga,
  criarAtracao,
  alterarAtracao,
  apagarAtracao,
} from "../services/atracoes.service.js";

// Os campos que o corpo de um pedido pode trazer, para criar ou alterar uma
// atração. É uma lista fechada: um campo que não esteja aqui é recusado.
const CAMPOS_DE_TEXTO = ["nome", "categoria"];
const CAMPOS_INTEIROS = ["fila", "lugares", "precoCentimos"];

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

/** GET /api/atracoes, com os filtros opcionais ?categoria= e ?filaMaxima= */
export async function listar(req, res) {
  const filtros = {};

  if (req.query.categoria !== undefined) {
    // Repetido, como ?categoria=Radical&categoria=Calma, o parâmetro chega
    // como um array, e não como um texto.
    if (typeof req.query.categoria !== "string") {
      res.status(400).json({ erro: "O parâmetro categoria tem de ser um texto, e só pode vir uma vez" });
      return;
    }
    filtros.categoria = req.query.categoria;
  }

  if (req.query.filaMaxima !== undefined) {
    const filaMaxima = paraInteiro(req.query.filaMaxima);
    if (filaMaxima === null || filaMaxima < 0) {
      res.status(400).json({ erro: "O parâmetro filaMaxima tem de ser um número inteiro, zero ou maior" });
      return;
    }
    filtros.filaMaxima = filaMaxima;
  }

  const atracoes = await listarAtracoes(filtros);
  res.json(atracoes);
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
