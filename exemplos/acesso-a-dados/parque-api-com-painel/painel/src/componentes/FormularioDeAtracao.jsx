// src/componentes/FormularioDeAtracao.jsx: o formulário de uma atração nova do parque.
// Verifica os campos no browser, envia a atração à API e mostra a resposta.
import { useState } from "react";
import { criarAtracao } from "../api.js";

// As categorias do contrato. Estão também no servidor, que as verifica outra vez:
// o browser não pode importar os ficheiros da API.
const CATEGORIAS = ["Radical", "Calma", "Terror"];

// Os campos começam vazios, e voltam a ficar vazios depois de criada uma atração.
// Os números também começam como texto, porque é texto que os campos guardam.
const CAMPOS_VAZIOS = { nome: "", categoria: "", fila: "", lugares: "", precoCentimos: "" };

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
function validarAtracao(campos) {
  const erros = {};
  if (campos.nome.trim() === "") {
    erros.nome = "Escreve o nome da atração.";
  }
  if (!CATEGORIAS.includes(campos.categoria)) {
    erros.categoria = "Escolhe a categoria.";
  }
  if (!inteiroDesde(campos.fila, 0)) {
    erros.fila = "A fila é um número inteiro, 0 ou mais.";
  }
  if (!inteiroDesde(campos.lugares, 1)) {
    erros.lugares = "Os lugares são um número inteiro, 1 ou mais.";
  }
  if (!inteiroDesde(campos.precoCentimos, 1)) {
    erros.precoCentimos = "O preço é um número inteiro de cêntimos, 1 ou mais.";
  }
  return erros;
}

/**
 * Mostra o formulário de uma atração nova e envia a atração à API.
 * Depois de cada envio, mostra se a atração foi criada ou porque não foi.
 * @param {object} props as propriedades do componente
 * @param {function} props.aoCriar chamada sem argumentos depois de a API criar a atração
 * @returns {JSX.Element} o formulário
 */
export default function FormularioDeAtracao({ aoCriar }) {
  const [campos, setCampos] = useState(CAMPOS_VAZIOS);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState("");
  // Se há um pedido a caminho. Enquanto é true, o botão fica desligado.
  const [aEnviar, setAEnviar] = useState(false);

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
   * Verifica os campos e, se estiverem certos, envia a atração à API.
   * @param {Event} evento o envio do formulário
   */
  async function aoSubmeter(evento) {
    // Sem esta linha, o browser enviava o formulário ele próprio e recarregava a página.
    evento.preventDefault();
    const errosDosCampos = validarAtracao(campos);
    setErros(errosDosCampos);
    if (Object.keys(errosDosCampos).length > 0) {
      setMensagem("A atração não foi criada. Corrige os campos assinalados.");
      return;
    }
    // A atração constrói-se campo a campo, na forma do contrato: os números
    // passam de texto a número aqui, porque a API só aceita números inteiros.
    const atracao = {
      nome: campos.nome.trim(),
      categoria: campos.categoria,
      fila: Number(campos.fila),
      lugares: Number(campos.lugares),
      precoCentimos: Number(campos.precoCentimos),
    };
    // Tira a mensagem do envio anterior, e desliga o botão até a resposta chegar:
    // um segundo clique já não envia nada.
    setMensagem("");
    setAEnviar(true);
    try {
      const criada = await criarAtracao(atracao);
      setMensagem(`A atração ${criada.nome} foi criada.`);
      setCampos(CAMPOS_VAZIOS);
      // Avisa o App: o contador aumenta, e a lista volta a pedir a página.
      aoCriar();
      setAEnviar(false);
    } catch (erro) {
      // A mensagem é a da API, ou a da falha de rede, escrita no api.js.
      setMensagem(`A atração não foi criada: ${erro.message}`);
      // Também quando o envio falha: sem esta linha, o botão ficava desligado.
      setAEnviar(false);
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
        <label htmlFor="fila">Pessoas na fila {erros.fila && <strong>{erros.fila}</strong>}</label>
        <input id="fila" name="fila" type="number" value={campos.fila} onChange={aoMudar} />
      </p>
      <p>
        <label htmlFor="lugares">Lugares de cada volta {erros.lugares && <strong>{erros.lugares}</strong>}</label>
        <input id="lugares" name="lugares" type="number" value={campos.lugares} onChange={aoMudar} />
      </p>
      <p>
        <label htmlFor="precoCentimos">
          Preço da volta em cêntimos, como 450 para 4,50 € {erros.precoCentimos && <strong>{erros.precoCentimos}</strong>}
        </label>
        <input id="precoCentimos" name="precoCentimos" type="number" value={campos.precoCentimos} onChange={aoMudar} />
      </p>
      <button type="submit" disabled={aEnviar}>
        {aEnviar ? "A enviar..." : "Criar a atração"}
      </button>
      {mensagem && <p>{mensagem}</p>}
    </form>
  );
}
