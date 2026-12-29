// src/exercicio-11/main.jsx: a página do exercício 11, em http://localhost:5173/exercicio-11.html.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import ListaDeAcessorios from "./ListaDeAcessorios.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <main>
      <h1>Acessórios do clube</h1>
      <ListaDeAcessorios />
    </main>
  </StrictMode>,
);
