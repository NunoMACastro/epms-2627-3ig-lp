// src/App.jsx: a página do editor das cenas de Fechado na escola.
// Junta a lista das cenas e o formulário de uma cena nova.
import { useState } from "react";
import ListaDeCenas from "./componentes/ListaDeCenas.jsx";
import FormularioDeCena from "./componentes/FormularioDeCena.jsx";

/**
 * O editor: a lista das cenas, página a página, e o formulário de uma cena nova.
 * @returns {JSX.Element} a página do editor
 */
export default function App() {
  // Quantas cenas o formulário já criou. Quando muda, a lista volta a pedir a
  // página à API, e a cena nova aparece.
  const [cenasCriadas, setCenasCriadas] = useState(0);

  return (
    <main>
      <h1>Editor de Fechado na escola</h1>
      <h2>As cenas</h2>
      <ListaDeCenas cenasCriadas={cenasCriadas} />
      <h2>Nova cena</h2>
      <FormularioDeCena aoCriar={() => setCenasCriadas(cenasCriadas + 1)} />
    </main>
  );
}
