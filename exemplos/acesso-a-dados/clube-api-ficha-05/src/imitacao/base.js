// src/imitacao/base.js: uma base de dados em memória, para a ficha correr sem o Atlas.
// O Mongoose é o verdadeiro: os schemas, as regras, as conversões e os erros são
// os dele. Só a base é que é imitada: guarda os documentos numa lista e escreve
// no terminal cada operação que recebe. Não precisas de ler nem de mudar este
// ficheiro para fazer a ficha.
import mongoose from "mongoose";

const { ObjectId } = mongoose.mongo;

/** Uma cópia de um documento, para ninguém mudar o que está guardado sem pedir. */
const copiar = (valor) => {
  if (Array.isArray(valor)) return valor.map(copiar);
  if (valor instanceof Date) return new Date(valor);
  if (valor === null || typeof valor !== "object" || valor instanceof ObjectId) return valor;
  return Object.fromEntries(Object.entries(valor).map(([campo, dentro]) => [campo, copiar(dentro)]));
};

/** Dois valores são iguais para a base: os ObjectId e as datas comparam-se pelo conteúdo. */
const iguais = (a, b) => {
  if (a instanceof ObjectId || b instanceof ObjectId) return String(a) === String(b);
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  // Um campo em falta conta como null, como no MongoDB.
  return a === b || (a ?? null) === (b ?? null);
};

const mesmoTipo = (a, b) => typeof a === typeof b;
const OPERADORES = {
  $eq: iguais,
  $ne: (a, b) => !iguais(a, b),
  $gt: (a, b) => mesmoTipo(a, b) && a > b,
  $gte: (a, b) => mesmoTipo(a, b) && a >= b,
  $lt: (a, b) => mesmoTipo(a, b) && a < b,
  $lte: (a, b) => mesmoTipo(a, b) && a <= b,
  $in: (a, lista) => lista.some((b) => iguais(a, b)),
  $nin: (a, lista) => !lista.some((b) => iguais(a, b)),
};

/** Diz se um documento cumpre um filtro do MongoDB. */
function cumpre(documento, filtro) {
  return Object.entries(filtro ?? {}).every(([campo, pedido]) => {
    if (campo === "$and") return pedido.every((parte) => cumpre(documento, parte));
    if (campo === "$or") return pedido.some((parte) => cumpre(documento, parte));
    const comOperadores = pedido !== null && typeof pedido === "object" && Object.keys(pedido)[0]?.startsWith("$");
    return Object.entries(comOperadores ? pedido : { $eq: pedido }).every(([nome, valor]) => {
      if (!OPERADORES[nome]) throw new Error(`A base imitada não conhece o operador ${nome}`);
      return OPERADORES[nome](documento[campo], valor);
    });
  });
}

/** Aplica uma alteração a um documento guardado, e diz se ele mudou. */
function aplicar(documento, alteracao) {
  const antes = JSON.stringify(documento);
  for (const [operador, campos] of Object.entries(alteracao)) {
    if (!["$set", "$inc", "$unset", "$setOnInsert"].includes(operador)) {
      throw new Error(`A base imitada não conhece o operador ${operador}`);
    }
    for (const [campo, valor] of Object.entries(campos)) {
      if (operador === "$set") documento[campo] = copiar(valor);
      if (operador === "$inc") documento[campo] = (documento[campo] ?? 0) + valor;
      if (operador === "$unset") delete documento[campo];
    }
  }
  return antes !== JSON.stringify(documento);
}

/** Escreve um filtro ou um documento numa linha, como se escreve em JavaScript. */
const escrever = (valor) => JSON.stringify(copiar(valor)).replace(/"([$\w]+)":/g, " $1: ").replace(/}/g, " }").replace(/{ }/g, "{}");

/** O documento como a base o guarda: o MongoDB põe sempre o _id em primeiro lugar. */
const guardar = (documento) => copiar({ _id: documento._id, ...documento });

/** Escreve uma quantidade com a palavra certa, como "1 documento" ou "6 documentos". */
const quantos = (numero, palavra) => `${numero} ${palavra}${numero === 1 ? "" : "s"}`;

/** Cada operação demora uns milissegundos, como numa base a que se chega pela rede. */
const viagem = () => new Promise((seguir) => setTimeout(seguir, 5));

/** Uma coleção em memória, com as operações que a ficha usa. */
class Colecao {
  constructor(nome, documentos, mostrar) {
    this.collectionName = nome;
    this.documentos = documentos;
    this.mostrar = mostrar;
  }

  /** Escreve no terminal o que chegou à base e o que ela fez. */
  relatar(operacao, pedido, resultado) {
    const entre = pedido === undefined ? "" : escrever(pedido);
    if (this.mostrar) console.log(`Na base, ${this.collectionName}.${operacao}(${entre}): ${resultado}`);
  }

  escolher(filtro) {
    return this.documentos.filter((documento) => cumpre(documento, filtro));
  }

  find(filtro, opcoes = {}) {
    let escolhidos = this.escolher(filtro).map(copiar);
    for (const [campo, sentido] of Object.entries(opcoes.sort ?? {}).reverse()) {
      escolhidos.sort((a, b) => (a[campo] < b[campo] ? -sentido : a[campo] > b[campo] ? sentido : 0));
    }
    escolhidos = escolhidos.slice(opcoes.skip ?? 0, opcoes.limit ? (opcoes.skip ?? 0) + opcoes.limit : undefined);
    return { toArray: async () => { await viagem(); this.relatar("find", filtro, quantos(escolhidos.length, "documento")); return escolhidos; } };
  }

  async findOne(filtro) {
    await viagem();
    const [documento] = this.escolher(filtro);
    this.relatar("findOne", filtro, documento ? "1 documento" : "nenhum documento");
    return documento ? copiar(documento) : null;
  }

  async countDocuments(filtro) {
    await viagem();
    const total = this.escolher(filtro).length;
    this.relatar("countDocuments", filtro, `${total}`);
    return total;
  }

  async insertOne(documento) {
    await viagem();
    this.documentos.push(guardar(documento));
    this.relatar("insertOne", documento, "1 inserido");
    return { acknowledged: true, insertedId: documento._id };
  }

  async insertMany(documentos) {
    await viagem();
    this.documentos.push(...documentos.map(guardar));
    this.relatar("insertMany", undefined, quantos(documentos.length, "inserido"));
    return { acknowledged: true, insertedCount: documentos.length, insertedIds: documentos.map((d) => d._id) };
  }

  async findOneAndUpdate(filtro, alteracao, opcoes = {}) {
    await viagem();
    const [documento] = this.escolher(filtro);
    if (!documento) {
      this.relatar("findOneAndUpdate", filtro, "nenhum documento");
      return null;
    }
    const antes = copiar(documento);
    aplicar(documento, alteracao);
    this.relatar("findOneAndUpdate", filtro, `1 alterado, com ${escrever(alteracao)}`);
    return opcoes.returnDocument === "after" ? copiar(documento) : antes;
  }

  async updateOne(filtro, alteracao) {
    await viagem();
    return this.alterar("updateOne", filtro, alteracao, this.escolher(filtro).slice(0, 1));
  }

  async updateMany(filtro, alteracao) {
    await viagem();
    return this.alterar("updateMany", filtro, alteracao, this.escolher(filtro));
  }

  alterar(operacao, filtro, alteracao, escolhidos) {
    const mudados = escolhidos.filter((documento) => aplicar(documento, alteracao)).length;
    this.relatar(operacao, filtro, `${quantos(mudados, "alterado")}, com ${escrever(alteracao)}`);
    return { acknowledged: true, modifiedCount: mudados, upsertedId: null, upsertedCount: 0, matchedCount: escolhidos.length };
  }

  async findOneAndDelete(filtro) {
    await viagem();
    const [documento] = this.escolher(filtro);
    this.apagar("findOneAndDelete", filtro, documento ? [documento] : []);
    return documento ?? null;
  }

  async deleteOne(filtro) {
    await viagem();
    return this.apagar("deleteOne", filtro, this.escolher(filtro).slice(0, 1));
  }

  async deleteMany(filtro) {
    await viagem();
    return this.apagar("deleteMany", filtro, this.escolher(filtro));
  }

  apagar(operacao, filtro, escolhidos) {
    for (const documento of escolhidos) this.documentos.splice(this.documentos.indexOf(documento), 1);
    this.relatar(operacao, filtro, quantos(escolhidos.length, "apagado"));
    return { acknowledged: true, deletedCount: escolhidos.length };
  }
}

/**
 * Faz com que o mongoose.connect abra uma base em memória, em vez de ir à internet.
 * @param {object} colecoes os documentos de cada coleção, pelo nome dela; as outras começam vazias
 * @param {boolean} [mostrar] true para escrever no terminal cada operação que chega à base
 */
export function imitarBase(colecoes, mostrar = true) {
  const guardadas = {};
  const base = {
    collection: (nome) => {
      guardadas[nome] ??= new Colecao(nome, (colecoes[nome] ?? []).map((d) => ({ _id: new ObjectId(), ...copiar(d) })), mostrar);
      return guardadas[nome];
    },
  };
  const verdadeiro = mongoose.__driver;
  /** Uma ligação do Mongoose que abre a base em memória, sem rede. */
  class Ligacao extends verdadeiro.Connection {
    async createClient(uri, opcoes) {
      this.name = opcoes?.dbName;
      this.db = base;
      this.client = { close: async () => {} };
      // Não há índices nem coleções para criar numa base em memória.
      this.config.autoIndex = false;
      this.config.autoCreate = false;
      this.onOpen();
      return this;
    }
  }
  mongoose.setDriver({ ...verdadeiro, Connection: Ligacao });
}
