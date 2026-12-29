import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// A API do clube só dá licença à origem http://localhost:5173. Com o strictPort,
// o Vite avisa se a porta estiver ocupada, em vez de escolher outra.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
