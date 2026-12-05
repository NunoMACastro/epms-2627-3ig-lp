// src/componentes/FormularioDeArtigo.jsx: o formulário de um artigo novo da papelaria.
// Verifica os campos no browser, envia o artigo à API e mostra a resposta.
import { useState } from "react";
import { criarArtigo } from "../api.js";

// As categorias do contrato. Estão também no servidor, que as verifica outra vez:
// o browser não pode importar os ficheiros da API.
const CATEGORIAS = ["Papel", "Escrita", "Desenho"];

// Os campos começam vazios, e voltam a ficar vazios depois de criado um artigo.
// Os números também começam como texto, porque é texto que os campos guardam.
const CAMPOS_VAZIOS = { nome: "", categoria: "", stock: "", stockMinimo: "", precoCentimos: "" };

/**
 * Diz se o texto de um campo é um número inteiro, igual ou maior do que o mínimo.
 * @param {string} texto o texto do campo, como "12"
 * @param {number} minimo o menor valor aceite
 * @returns {boolean} true se o texto for um inteiro igual ou maior do que o mínimo
 */
function inteiroDesde(texto, minimo) {
  // O Number("") dá 0: sem esta verificação, um campo vazio passava por 0.
  if (texto.trim() === "") {
    return false;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) && numero >= minimo;
}

/**
 * Verifica os campos do formulário com as regras do contrato, antes de enviar.
 * Estas verificações ajudam quem preenche; quem decide é a API, que as verifica outra vez.
 * @param {object} campos o texto de cada campo, tal como está no formulário
 * @returns {object} uma mensagem por campo errado, ou {} quando estão todos certos
 */
function validarArtigo(campos) {
  const erros = {};
  if (campos.nome.trim() === "") {
    erros.nome = "Escreve o nome do artigo.";
  }
  if (!CATEGORIAS.includes(campos.categoria)) {
    erros.categoria = "Escolhe a categoria.";
  }
  if (!inteiroDesde(campos.stock, 0)) {
    erros.stock = "O stock é um número inteiro, 0 ou mais.";
  }
  if (!inteiroDesde(campos.stockMinimo, 0)) {
    erros.stockMinimo = "O stock mínimo é um número inteiro, 0 ou mais.";
  }
  if (!inteiroDesde(campos.precoCentimos, 1)) {
    erros.precoCentimos = "O preço é um número inteiro de cêntimos, 1 ou mais.";
  }
  return erros;
}

/**
 * Mostra o formulário de um artigo novo e envia o artigo à API.
 * Depois de cada envio, mostra se o artigo foi criado ou porque não foi.
 * @param {object} props as propriedades do componente
 * @param {function} props.aoCriar chamada sem argumentos depois de a API criar o artigo
 * @returns {JSX.Element} o formulário
 */
export default function FormularioDeArtigo({ aoCriar }) {
  const [campos, setCampos] = useState(CAMPOS_VAZIOS);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState("");

  /**
   * Guarda no estado o que se escreveu ou escolheu num campo, pelo name do campo.
   * @param {Event} evento o evento do campo que mudou
   */
  function aoMudar(evento) {
    // Um objeto novo, com todos os campos e o que mudou: o React só volta a
    // desenhar quando o estado é um objeto novo, e não o mesmo alterado.
    setCampos({ ...campos, [evento.target.name]: evento.target.value });
  }

  /**
   * Verifica os campos e, se estiverem certos, envia o artigo à API.
   * @param {Event} evento o envio do formulário
   */
  async function aoSubmeter(evento) {
    // Sem esta linha, o browser enviava o formulário ele próprio e recarregava a página.
    evento.preventDefault();
    const errosDosCampos = validarArtigo(campos);
    setErros(errosDosCampos);
    if (Object.keys(errosDosCampos).length > 0) {
      setMensagem("O artigo não foi criado. Corrige os campos assinalados.");
      return;
    }
    // O artigo constrói-se campo a campo, na forma do contrato: os números
    // passam de texto a número aqui, porque a API só aceita números inteiros.
    const artigo = {
      nome: campos.nome.trim(),
      categoria: campos.categoria,
      stock: Number(campos.stock),
      stockMinimo: Number(campos.stockMinimo),
      precoCentimos: Number(campos.precoCentimos),
    };
    try {
      const criado = await criarArtigo(artigo);
      setMensagem(`O artigo ${criado.nome} foi criado.`);
      setCampos(CAMPOS_VAZIOS);
      // Avisa o App: o contador aumenta, e a lista volta a pedir a página.
      aoCriar();
    } catch (erro) {
      // A mensagem é a da API, ou a da falha de rede, escrita no api.js.
      setMensagem(`O artigo não foi criado: ${erro.message}`);
    }
  }

  // Cada campo tem o seu rótulo, e a mensagem do erro fica dentro dele,
  // para o leitor de ecrã a ler com o campo.
  return (
    <form onSubmit={aoSubmeter}>
      <p>
        <label htmlFor="nome">Nome {erros.nome && <strong>{erros.nome}</strong>}</label>
        <input id="nome" name="nome" maxLength={60} value={campos.nome} onChange={aoMudar} />
      </p>
      <p>
        <label htmlFor="categoria">Categoria {erros.categoria && <strong>{erros.categoria}</strong>}</label>
        <select id="categoria" name="categoria" value={campos.categoria} onChange={aoMudar}>
          <option value="">Escolhe uma categoria</option>
          {CATEGORIAS.map((categoria) => (
            <option key={categoria} value={categoria}>
              {categoria}
            </option>
          ))}
        </select>
      </p>
      <p>
        <label htmlFor="stock">Stock {erros.stock && <strong>{erros.stock}</strong>}</label>
        <input id="stock" name="stock" type="number" value={campos.stock} onChange={aoMudar} />
      </p>
      <p>
        <label htmlFor="stockMinimo">Stock mínimo {erros.stockMinimo && <strong>{erros.stockMinimo}</strong>}</label>
        <input id="stockMinimo" name="stockMinimo" type="number" value={campos.stockMinimo} onChange={aoMudar} />
      </p>
      <p>
        <label htmlFor="precoCentimos">
          Preço em cêntimos, como 250 para 2,50 € {erros.precoCentimos && <strong>{erros.precoCentimos}</strong>}
        </label>
        <input id="precoCentimos" name="precoCentimos" type="number" value={campos.precoCentimos} onChange={aoMudar} />
      </p>
      <button type="submit">Criar o artigo</button>
      {mensagem && <p>{mensagem}</p>}
    </form>
  );
}
