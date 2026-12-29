// src/App.jsx: a página do clube. Junta a lista dos jogos e o formulário de um jogo novo.
import ListaDeJogos from "./componentes/ListaDeJogos.jsx";
import FormularioDeJogo from "./componentes/FormularioDeJogo.jsx";

/**
 * A página do clube de videojogos.
 * @returns {JSX.Element}
 */
export default function App() {
  return (
    <main>
      <h1>Jogos do clube</h1>
      <ListaDeJogos />
      <h2>Novo jogo</h2>
      <FormularioDeJogo />
    </main>
  );
}
