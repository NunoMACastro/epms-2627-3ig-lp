// src/componentes/FormularioDeCena.jsx: o formulário de uma cena nova, com os campos
// da página "Nova cena" do passo 5.
import { useState } from "react";
import { criarCena } from "../api.js";

// Os campos começam vazios, e voltam a ficar vazios depois de criada uma cena.
const CAMPOS_VAZIOS = { codigo: "", titulo: "", texto: "", escolhaTexto: "", escolhaDestino: "" };

/**
 * Verifica os campos do formulário antes de enviar: nenhum pode ficar vazio.
 * Os comprimentos máximos estão no maxLength de cada campo, e o browser não deixa
 * escrever mais. Estas verificações ajudam quem preenche; quem decide é a API.
 * @param {object} campos o texto de cada campo, tal como está no formulário
 * @returns {object} uma mensagem por campo errado, ou {} quando estão todos certos
 */
function validarCena(campos) {
  const erros = {};
  // O trim tira os espaços do início e do fim: um campo só com espaços está vazio.
  if (campos.codigo.trim() === "") {
    erros.codigo = "Escreve o código da cena.";
  }
  if (campos.titulo.trim() === "") {
    erros.titulo = "Escreve o título da cena.";
  }
  if (campos.texto.trim() === "") {
    erros.texto = "Escreve o texto da cena.";
  }
  if (campos.escolhaTexto.trim() === "") {
    erros.escolhaTexto = "Escreve o texto da escolha.";
  }
  if (campos.escolhaDestino.trim() === "") {
    erros.escolhaDestino = "Escreve o código da cena para onde a escolha leva.";
  }
  return erros;
}

/**
 * Mostra o formulário de uma cena nova e envia a cena à API.
 * Depois de cada envio, mostra se a cena foi criada ou porque não foi.
 * @param {object} props as propriedades do componente
 * @param {function} props.aoCriar chamada sem argumentos depois de a API criar a cena
 * @returns {JSX.Element} o formulário
 */
export default function FormularioDeCena({ aoCriar }) {
  const [campos, setCampos] = useState(CAMPOS_VAZIOS);
  const [erros, setErros] = useState({});
  // Se há um pedido a caminho. Enquanto é true, o botão fica desligado.
  const [aEnviar, setAEnviar] = useState(false);
  const [mensagem, setMensagem] = useState("");

  /**
   * Guarda no estado o que se escreveu num campo, pelo name do campo.
   * @param {Event} evento o evento do campo que mudou
   */
  function aoMudar(evento) {
    // Um objeto novo, com todos os campos e o que mudou: o React só volta a
    // desenhar quando o estado é um objeto novo, e não o mesmo alterado.
    setCampos({ ...campos, [evento.target.name]: evento.target.value });
  }

  /**
   * Verifica os campos e, se estiverem certos, envia a cena à API.
   * @param {Event} evento o envio do formulário
   */
  async function aoSubmeter(evento) {
    // Sem esta linha, o browser enviava o formulário ele próprio e recarregava a página.
    evento.preventDefault();
    const errosDosCampos = validarCena(campos);
    setErros(errosDosCampos);
    if (Object.keys(errosDosCampos).length > 0) {
      setMensagem("A cena não foi criada. Corrige os campos assinalados.");
      return;
    }
    // A cena constrói-se campo a campo, na forma do contrato, sem os espaços do
    // início e do fim. Como no passo 5, o formulário cria sempre uma cena que
    // não é final, com uma escolha.
    const cena = {
      codigo: campos.codigo.trim(),
      titulo: campos.titulo.trim(),
      texto: campos.texto.trim(),
      final: false,
      escolhas: [{ texto: campos.escolhaTexto.trim(), destino: campos.escolhaDestino.trim() }],
    };
    // Desliga o botão até a resposta chegar: um segundo clique já não envia nada.
    setAEnviar(true);
    try {
      const criada = await criarCena(cena);
      setMensagem(`A cena ${criada.codigo} foi criada.`);
      setCampos(CAMPOS_VAZIOS);
      // Avisa o App: o contador aumenta, e a lista volta a pedir a página.
      aoCriar();
      setAEnviar(false);
    } catch (erro) {
      // A mensagem é a da API, como "Já existe uma cena com o código corredor",
      // ou a da falha de rede, escrita no api.js.
      setMensagem(`A cena não foi criada: ${erro.message}`);
      // Também quando o envio falha: sem esta linha, o botão ficava desligado.
      setAEnviar(false);
    }
  }

  // Cada campo tem o seu rótulo, e a mensagem do erro fica dentro dele, como
  // no formulário do passo 5, para o leitor de ecrã a ler com o campo.
  return (
    <form onSubmit={aoSubmeter}>
      <p>
        <label htmlFor="codigo">
          Código da cena
          <span className="ajuda">Curto e sem espaços, como sala-13. Fica no endereço da cena.</span>
          {erros.codigo && <strong>{erros.codigo}</strong>}
        </label>
        <input id="codigo" name="codigo" maxLength={30} value={campos.codigo} onChange={aoMudar} />
      </p>
      <p>
        <label htmlFor="titulo">Título {erros.titulo && <strong>{erros.titulo}</strong>}</label>
        <input id="titulo" name="titulo" maxLength={60} value={campos.titulo} onChange={aoMudar} />
      </p>
      <p>
        <label htmlFor="texto">Texto da cena {erros.texto && <strong>{erros.texto}</strong>}</label>
        <textarea id="texto" name="texto" rows={5} maxLength={600} value={campos.texto} onChange={aoMudar} />
      </p>
      <fieldset>
        <legend>A primeira escolha</legend>
        <p>
          <label htmlFor="escolhaTexto">
            O que o jogador pode fazer {erros.escolhaTexto && <strong>{erros.escolhaTexto}</strong>}
          </label>
          <input id="escolhaTexto" name="escolhaTexto" maxLength={80} value={campos.escolhaTexto} onChange={aoMudar} />
        </p>
        <p>
          <label htmlFor="escolhaDestino">
            Leva à cena com o código {erros.escolhaDestino && <strong>{erros.escolhaDestino}</strong>}
          </label>
          <input
            id="escolhaDestino"
            name="escolhaDestino"
            maxLength={30}
            value={campos.escolhaDestino}
            onChange={aoMudar}
          />
        </p>
      </fieldset>
      <button type="submit" disabled={aEnviar}>
        {aEnviar ? "A enviar..." : "Criar a cena"}
      </button>
      {mensagem && <p>{mensagem}</p>}
    </form>
  );
}
