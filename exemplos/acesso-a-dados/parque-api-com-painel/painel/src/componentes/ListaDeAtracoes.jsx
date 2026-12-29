// src/componentes/ListaDeAtracoes.jsx: a lista das atrações do parque, pedida à API
// uma página de cada vez.
import { useEffect, useState } from "react";
import { listarAtracoes } from "../api.js";

/**
 * Mostra uma página da lista das atrações, com os botões para mudar de página.
 * Volta a pedir a página quando o número dela muda e quando o formulário cria uma atração.
 * @param {object} props as propriedades do componente
 * @param {number} props.atracoesCriadas quantas atrações o formulário já criou; quando muda, a lista volta a pedir a página
 * @returns {JSX.Element} a lista com os botões, ou a mensagem do estado em que está
 */
export default function ListaDeAtracoes({ atracoesCriadas }) {
  const [numeroDaPagina, setNumeroDaPagina] = useState(1);
  // O estado do pedido: "a-carregar", "erro" ou "pronta". É um só de cada vez,
  // e por isso uma só variável, e não três verdadeiros ou falsos.
  const [estado, setEstado] = useState("a-carregar");
  const [pagina, setPagina] = useState(null);
  const [mensagem, setMensagem] = useState("");

  // Pedir a página à API é falar com o exterior, e por isso faz-se num efeito.
  // Corre quando o componente aparece, e outra vez sempre que uma das duas
  // variáveis da lista muda.
  useEffect(() => {
    async function carregar() {
      setEstado("a-carregar");
      try {
        const resposta = await listarAtracoes(numeroDaPagina);
        setPagina(resposta);
        setEstado("pronta");
      } catch (erro) {
        setMensagem(erro.message);
        setEstado("erro");
      }
    }
    carregar();
  }, [numeroDaPagina, atracoesCriadas]);

  if (estado === "a-carregar") {
    return <p>A carregar as atrações...</p>;
  }
  if (estado === "erro") {
    return <p className="erro">{mensagem}</p>;
  }
  // Uma página sem atrações não é um erro: a API respondeu 200, com a lista vazia.
  if (pagina.atracoes.length === 0) {
    return <p>Não há atrações nesta página.</p>;
  }
  return (
    <div>
      <ul>
        {pagina.atracoes.map((atracao) => (
          <li key={atracao._id}>
            <span className="nome">{atracao.nome}</span>
            <span className="categoria">{atracao.categoria}</span>
            <span className="fila">{atracao.fila} na fila</span>
          </li>
        ))}
      </ul>
      <p>
        Página {pagina.pagina} de {pagina.totalPaginas}
      </p>
      {/* O limite de cima vem da resposta, no totalPaginas; o de baixo é a página 1. */}
      <button type="button" disabled={numeroDaPagina === 1} onClick={() => setNumeroDaPagina(numeroDaPagina - 1)}>
        Anterior
      </button>
      <button
        type="button"
        disabled={numeroDaPagina >= pagina.totalPaginas}
        onClick={() => setNumeroDaPagina(numeroDaPagina + 1)}
      >
        Seguinte
      </button>
    </div>
  );
}
