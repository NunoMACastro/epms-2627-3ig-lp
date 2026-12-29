// src/imitacao/modelo.js: imita, em memória, a parte do Mongoose que a ficha usa.
// Um modelo criado aqui aceita o find, com o sort, o skip e o limit encadeados,
// e o countDocuments, e responde como o MongoDB responderia. Não precisas de
// ler nem de mudar este ficheiro para fazer a ficha.

/**
 * Converte um valor do filtro para o tipo do campo, como faz o Mongoose.
 * @param {string} modelo o nome do modelo, para a mensagem de erro
 * @param {string} campo o nome do campo
 * @param {Function | undefined} tipo String, Number ou Boolean; undefined num campo que não existe
 * @param {unknown} valor o valor escrito no filtro
 * @returns {unknown} o valor no tipo do campo
 */
function converter(modelo, campo, tipo, valor) {
  if (tipo === undefined || valor === null || valor === undefined || valor.constructor === tipo) {
    return valor;
  }
  if (tipo === String && typeof valor !== "object") return String(valor);
  if (tipo === Number && valor !== "" && !Number.isNaN(Number(valor))) return Number(valor);
  if (tipo === Boolean && ["true", "1", 1, "yes"].includes(valor)) return true;
  if (tipo === Boolean && ["false", "0", 0, "no"].includes(valor)) return false;
  throw new Error(`Cast to ${tipo.name} failed for value "${valor}" (type ${typeof valor}) at path "${campo}" for model "${modelo}"`);
}

// O que cada operador responde. O MongoDB só compara valores do mesmo tipo.
const mesmoTipo = (a, b) => typeof a === typeof b;
const OPERADORES = {
  $eq: (a, b) => a === b,
  $ne: (a, b) => a !== b,
  $gt: (a, b) => mesmoTipo(a, b) && a > b,
  $gte: (a, b) => mesmoTipo(a, b) && a >= b,
  $lt: (a, b) => mesmoTipo(a, b) && a < b,
  $lte: (a, b) => mesmoTipo(a, b) && a <= b,
  $in: (a, lista) => lista.includes(a),
  $nin: (a, lista) => !lista.includes(a),
};

/**
 * Transforma um filtro do MongoDB numa função que diz se um documento o cumpre.
 * @param {string} modelo o nome do modelo
 * @param {object} campos o tipo de cada campo
 * @param {object} filtro o filtro, como se escreve na barra do Atlas
 * @returns {(documento: object) => boolean}
 */
function lerFiltro(modelo, campos, filtro) {
  const condicoes = Object.entries(filtro).map(([campo, pedido]) => {
    if (campo === "$or" || campo === "$and") {
      const partes = pedido.map((parte) => lerFiltro(modelo, campos, parte));
      return campo === "$or" ? (d) => partes.some((parte) => parte(d)) : (d) => partes.every((parte) => parte(d));
    }
    if (campo.startsWith("$")) throw new Error(`unknown top level operator: ${campo}`);
    // Uma lista no lugar de um valor quer dizer "um destes", como no Mongoose.
    const operadores = Array.isArray(pedido)
      ? { $in: pedido }
      : pedido !== null && typeof pedido === "object" ? pedido : { $eq: pedido };
    const testes = Object.entries(operadores).map(([nome, valor]) => {
      if (!OPERADORES[nome]) throw new Error(`Can't use ${nome} with ${campos[campo]?.name ?? "this field"}.`);
      const certo = Array.isArray(valor)
        ? valor.map((v) => converter(modelo, campo, campos[campo], v))
        : converter(modelo, campo, campos[campo], valor);
      return (documento) => OPERADORES[nome](documento[campo], certo);
    });
    return (documento) => testes.every((teste) => teste(documento));
  });
  return (documento) => condicoes.every((condicao) => condicao(documento));
}

/**
 * Transforma uma projeção numa função que a aplica a um documento.
 * @param {object} projecao cada campo com 1, para aparecer, ou 0, para ficar escondido
 * @returns {(documento: object) => object} devolve uma cópia, só com os campos escolhidos
 * @throws {Error} quando a projeção mistura campos a mostrar com campos a esconder
 */
function lerProjecao(projecao) {
  const pares = Object.entries(projecao);
  const semId = pares.filter(([campo]) => campo !== "_id");
  const mostra = semId.length > 0 ? Boolean(semId[0][1]) : projecao._id === 1;
  for (const [campo, valor] of semId) {
    if (Boolean(valor) !== mostra) {
      throw new Error(mostra
        ? `Cannot do exclusion on field ${campo} in inclusion projection`
        : `Cannot do inclusion on field ${campo} in exclusion projection`);
    }
  }
  const comId = projecao._id === undefined || Boolean(projecao._id);
  return (documento) => Object.fromEntries(Object.entries(documento).filter(([campo]) => {
    if (campo === "_id") return comId;
    return (campo in projecao) === mostra;
  }));
}

/** Uma consulta por fazer: o sort, o skip e o limit juntam-lhe partes, e o await fá-la. */
class Consulta {
  /**
   * @param {() => object[]} escolher devolve os documentos que cumprem o filtro
   * @param {object} projecao os campos a mostrar ou a esconder
   * @param {(texto: string) => void} avisar recebe o relato de cada consulta
   */
  constructor(escolher, projecao, avisar) {
    this.escolher = escolher;
    this.avisar = avisar;
    this.projecao = projecao ?? {};
    this.ordem = [];
    this.salto = 0;
    this.maximo = 0;
  }

  /** @param {object} ordem cada campo com 1, crescente, ou -1, decrescente */
  sort(ordem) {
    this.ordem = Object.entries(ordem ?? {});
    return this;
  }

  /** @param {number} salto quantos documentos saltar */
  skip(salto) {
    this.salto = Number(salto);
    return this;
  }

  /** @param {number} maximo quantos documentos devolver, no máximo; 0 quer dizer todos */
  limit(maximo) {
    this.maximo = Math.abs(Number(maximo));
    return this;
  }

  /** Faz a consulta: filtro, ordem, salto, limite e, no fim, os campos. */
  executar() {
    if (!(this.salto >= 0)) throw new Error(`BSON field 'skip' value must be >= 0, actual value '${this.salto}'`);
    const projetar = lerProjecao(this.projecao);
    const documentos = this.escolher();
    // Entre empatados, o MongoDB não promete ordem nenhuma. Aqui trocam de
    // lugar página sim, página não, para o erro se ver sempre.
    const trocados = this.maximo > 0 && Math.floor(this.salto / this.maximo) % 2 === 1;
    const ordenados = this.ordem.length === 0 ? documentos : documentos
      .map((documento, posicao) => ({ documento, posicao }))
      .sort((a, b) => {
        for (const [campo, sentido] of this.ordem) {
          if (a.documento[campo] < b.documento[campo]) return -sentido;
          if (a.documento[campo] > b.documento[campo]) return Number(sentido);
        }
        return trocados ? b.posicao - a.posicao : a.posicao - b.posicao;
      })
      .map((par) => par.documento);
    const fim = this.maximo > 0 ? this.salto + this.maximo : undefined;
    const resultado = ordenados.slice(this.salto, fim).map(projetar);
    const mostrados = resultado.length > 0 ? `, com ${Object.keys(resultado[0]).join(", ")}` : "";
    this.avisar(`find: ${resultado.length} documentos${mostrados}`);
    return resultado;
  }

  /** O await chama este método: é aqui que a consulta se faz, e não antes. */
  then(cumprir, falhar) {
    return new Promise((resolver) => resolver(this.executar())).then(cumprir, falhar);
  }
}

/**
 * Cria um modelo com documentos em memória.
 * @param {string} nome o nome do modelo, como "Jogo"
 * @param {object} campos o tipo de cada campo: String, Number ou Boolean
 * @param {object[]} documentos os documentos da coleção
 * @param {boolean} [mostrar] true para escrever no terminal o que cada consulta devolveu
 * @returns {{ find: Function, countDocuments: Function }}
 */
export function criarModelo(nome, campos, documentos, mostrar = false) {
  const escolher = (filtro) => documentos.filter(lerFiltro(nome, campos, filtro ?? {}));
  const avisar = (texto) => mostrar && console.log(`Da base, ${nome}.${texto}`);
  return {
    find: (filtro, projecao) => new Consulta(() => escolher(filtro), projecao, avisar),
    countDocuments: async (filtro) => {
      const total = escolher(filtro).length;
      avisar(`countDocuments: ${total}`);
      return total;
    },
  };
}
