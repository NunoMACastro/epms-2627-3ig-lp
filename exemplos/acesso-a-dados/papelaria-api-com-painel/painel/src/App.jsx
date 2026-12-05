// src/App.jsx: a página do painel da papelaria.
// Junta a lista dos artigos e o formulário de um artigo novo.
import { useState } from "react";
import ListaDeArtigos from "./componentes/ListaDeArtigos.jsx";
import FormularioDeArtigo from "./componentes/FormularioDeArtigo.jsx";

/**
 * O painel: a lista dos artigos, página a página, e o formulário de um artigo novo.
 * @returns {JSX.Element} a página do painel
 */
export default function App() {
  // Quantos artigos o formulário já criou. Quando muda, a lista volta a pedir
  // a página à API, e o artigo novo aparece, se for dessa página.
  const [artigosCriados, setArtigosCriados] = useState(0);

  return (
    <main>
      <h1>Painel da papelaria</h1>
      <h2>Os artigos</h2>
      <ListaDeArtigos artigosCriados={artigosCriados} />
      <h2>Novo artigo</h2>
      <FormularioDeArtigo aoCriar={() => setArtigosCriados(artigosCriados + 1)} />
    </main>
  );
}
