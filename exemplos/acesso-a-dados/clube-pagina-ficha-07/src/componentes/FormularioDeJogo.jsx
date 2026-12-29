// src/componentes/FormularioDeJogo.jsx: o formulário de um jogo novo do clube.
import { useState } from "react";

const GENEROS = ["Construção", "Corrida", "Puzzle", "Desporto", "Festa"];

// Os campos começam assim, e voltam a ficar assim depois de criado um jogo.
const CAMPOS_VAZIOS = { genero: "", jogadoresMax: "", disponivel: true };

/**
 * Mostra o formulário de um jogo novo. Ainda não tem o título, e não envia nada.
 * @returns {JSX.Element}
 */
export default function FormularioDeJogo() {
  const [campos, setCampos] = useState(CAMPOS_VAZIOS);

  /**
   * Guarda no estado o que mudou num campo, pelo name do campo.
   * @param {Event} evento o evento do campo que mudou
   */
  function aoMudar(evento) {
    const { name, type, value, checked } = evento.target;
    // Uma caixa de seleção diz se está marcada no checked, e não no value.
    setCampos({ ...campos, [name]: type === "checkbox" ? checked : value });
  }

  /**
   * Trata o envio do formulário.
   * @param {Event} evento o envio
   */
  function aoSubmeter(evento) {
    evento.preventDefault();
  }

  return (
    <form onSubmit={aoSubmeter}>
      <p>
        <label htmlFor="genero">Género</label>
        <select id="genero" name="genero" value={campos.genero} onChange={aoMudar}>
          <option value="">Escolhe um género</option>
          {GENEROS.map((genero) => (
            <option key={genero} value={genero}>
              {genero}
            </option>
          ))}
        </select>
      </p>
      <p>
        <label htmlFor="jogadoresMax">Número máximo de jogadores</label>
        <input id="jogadoresMax" name="jogadoresMax" type="number" value={campos.jogadoresMax} onChange={aoMudar} />
      </p>
      <p>
        <label htmlFor="disponivel">
          <input id="disponivel" name="disponivel" type="checkbox" checked={campos.disponivel} onChange={aoMudar} />
          Já se pode levar para casa
        </label>
      </p>
      <button type="submit">Criar o jogo</button>
    </form>
  );
}
