// src/componentes/ListaDeJogos.jsx: a lista dos jogos do clube.
import { useEffect, useState } from "react";
import { listarJogos } from "../api-clube.js";

/**
 * Mostra a primeira página da lista dos jogos.
 * @returns {JSX.Element | null} a lista, ou nada enquanto ela não chega
 */
export default function ListaDeJogos() {
  const [pagina, setPagina] = useState(null);

  useEffect(() => {
    async function carregar() {
      const resposta = await listarJogos(1);
      setPagina(resposta);
    }
    carregar();
  }, []);

  if (pagina === null) {
    return null;
  }
  return (
    <div>
      <ul>
        {pagina.jogos.map((jogo) => (
          <li key={jogo._id} data-genero={jogo.genero}>
            <span className="titulo">{jogo.titulo}</span>
            <span className="genero">{jogo.genero}</span>
            {!jogo.disponivel && <span className="aviso">Emprestado</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
