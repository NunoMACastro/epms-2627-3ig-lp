// src/rotas/jogos.rotas.js: que pedido vai para que função do controller.
// Os caminhos são relativos a /api/jogos, onde o server.js monta este router.
import express from "express";
import { listar } from "../controllers/jogos.controller.js";

const router = express.Router();

router.get("/", listar);

export default router;
