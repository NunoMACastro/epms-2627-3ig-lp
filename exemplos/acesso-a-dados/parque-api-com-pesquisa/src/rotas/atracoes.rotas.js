// src/rotas/atracoes.rotas.js: que pedido vai para que função do controller.
// Os caminhos são relativos ao sítio onde este router é montado, em server.js:
// "/" quer dizer /api/atracoes, e "/:id" quer dizer /api/atracoes/:id.
import express from "express";
import { listar, filasLongas, obter, criar, alterar, apagar } from "../controllers/atracoes.controller.js";

const router = express.Router();

router.get("/", listar);
// O caminho fixo vem antes do caminho com parâmetro. Ao contrário,
// /filas-longas seria tratado como um :id, e daria 400.
router.get("/filas-longas", filasLongas);
router.get("/:id", obter);
router.post("/", criar);
router.patch("/:id", alterar);
router.delete("/:id", apagar);

export default router;
