// src/App.jsx: a página do painel do parque.
// Junta a lista das atrações e o formulário de uma atração nova.
import { useState } from "react";
import ListaDeAtracoes from "./componentes/ListaDeAtracoes.jsx";
import FormularioDeAtracao from "./componentes/FormularioDeAtracao.jsx";

/**
 * O painel: a lista das atrações, página a página, e o formulário de uma atração nova.
 * @returns {JSX.Element} a página do painel
 */
export default function App() {
  // Quantas atrações o formulário já criou. Quando muda, a lista volta a pedir
  // a página à API, e a atração nova aparece, se for dessa página.
  const [atracoesCriadas, setAtracoesCriadas] = useState(0);

  return (
    <main>
      <h1>O meu parque</h1>
      <h2>As filas agora</h2>
      <ListaDeAtracoes atracoesCriadas={atracoesCriadas} />
      <h2>Nova atração</h2>
      <FormularioDeAtracao aoCriar={() => setAtracoesCriadas(atracoesCriadas + 1)} />
    </main>
  );
}
