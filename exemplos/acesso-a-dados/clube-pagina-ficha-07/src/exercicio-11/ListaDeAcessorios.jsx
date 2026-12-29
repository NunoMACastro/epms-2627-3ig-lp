// src/exercicio-11/ListaDeAcessorios.jsx: a lista dos acessórios do clube, com dois erros.
// São sete acessórios, três por página. A listarAcessorios está certa.
import { useEffect, useState } from "react";

/**
 * Pede à API uma página da lista dos acessórios.
 * @param {number} numero o número da página, de 1 para cima
 * @returns {Promise<object>} { pagina, limite, total, totalPaginas, acessorios }
 * @throws {Error} com a mensagem da API, ou a da falha de rede
 */
async function listarAcessorios(numero) {
  let resposta;
  try {
    resposta = await fetch(`http://localhost:3006/api/acessorios?pagina=${numero}`);
  } catch {
    throw new Error("Não foi possível falar com o clube. Tenta outra vez daqui a pouco.");
  }
  const corpo = await resposta.json();
  if (!resposta.ok) {
    throw new Error(corpo.erro);
  }
  return corpo;
}

/**
 * Mostra uma página da lista dos acessórios, com os botões para mudar de página.
 * @returns {JSX.Element}
 */
export default function ListaDeAcessorios() {
  const [numero, setNumero] = useState(0);
  const [estado, setEstado] = useState("a-carregar");
  const [pagina, setPagina] = useState(null);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    async function carregar() {
      setEstado("a-carregar");
      try {
        const resposta = await listarAcessorios(numero);
        setPagina(resposta);
        setEstado("pronta");
      } catch (erro) {
        setMensagem(erro.message);
        setEstado("erro");
      }
    }
    carregar();
  }, [numero]);

  if (estado === "a-carregar") return <p>A carregar os acessórios...</p>;
  if (estado === "erro") return <p className="erro">{mensagem}</p>;
  if (pagina.acessorios.length === 0) return <p>Não há acessórios para mostrar.</p>;
  return (
    <div>
      <ul>
        {pagina.acessorios.map((acessorio) => (
          <li key={acessorio.nome}>
            <span className="titulo">{acessorio.nome}</span>
          </li>
        ))}
      </ul>
      <p>
        Página {pagina.pagina} de {pagina.totalPaginas}
      </p>
      <button type="button" disabled={numero === 1} onClick={() => setNumero(numero - 1)}>
        Anterior
      </button>
      <button type="button" disabled={numero > pagina.totalPaginas} onClick={() => setNumero(numero + 1)}>
        Seguinte
      </button>
    </div>
  );
}
