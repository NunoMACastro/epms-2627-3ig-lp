// pedidos.js: faz à API os pedidos de um exercício e mostra cada resposta.
// Corre-se com a API ligada noutro terminal: node pedidos.js 5
// Não diz se a resposta está certa: isso vês tu, com o contrato e a tabela do
// enunciado. Podes acrescentar pedidos teus às listas.
const API = "http://localhost:3004";

const PEDIDOS = {
  1: ["/api/jogos", "/api/jogos?jornada=2", "/api/jogos?jornada=5", "/api/jogos?jornada=0", "/api/jogos?jornada=segunda", "/api/jogos?golos=4", "/api/jogos?golos=0", "/api/jogos?golos=", "/api/jogos?cor=azul"],
  5: ["/api/estado", "/api/equipas"],
  6: ["/api/equipas/3", "/api/equipas/9", "/api/equipas/0", "/api/equipas/x", "/api/equipas/1.5"],
  7: ["/api/equipa", "/equipas", "/api/equipas/3/jogadores", "/api/estado", "/api/equipas/3"],
  8: ["/api/jogos", "/api/jogos?jornada=1", "/api/jogos?jornada=7", "/api/jogos?jornada=0", "/api/jogos?jornada=", "/api/jogos?jornada=1.5", "/api/jogos?jornada=2x", "/api/equipas"],
  9: ["/api/jogos?golos=3", "/api/jogos?golos=4", "/api/jogos?golos=5", "/api/jogos?golos=0", "/api/jogos?golos=", "/api/jogos?golos=-1", "/api/jogos?golos=2.5", "/api/jogos?equipa=3", "/api/jogos?equipa=3&jornada=2", "/api/jogos?equipa=1&golos=4", "/api/jogos?jornada=2&golos=4", "/api/jogos?equipa=9", "/api/jogos?equipa=0", "/api/jogos?equipa=", "/api/jogos?equipa=x"],
  11: ["/api/equipas/cores", "/api/equipas/3", "/api/equipas/x"],
  12: ["/api/jogos/empates", "/api/jogos/3", "/api/jogos/99", "/api/jogos/0", "/api/jogos/1.5", "/api/jogos/abc", "/api/jogos/empate"],
  13: ["/api/equipas/1/pontos", "/api/equipas/2/pontos", "/api/equipas/3/pontos", "/api/equipas/4/pontos", "/api/equipas/9/pontos", "/api/equipas/0/pontos", "/api/equipas/1.5/pontos", "/api/equipas/x/pontos", "/api/equipas/3"],
};

const lista = PEDIDOS[process.argv[2]];
if (lista === undefined) {
  console.error(`Diz que exercício queres, no fim do comando: ${Object.keys(PEDIDOS).join(", ")}`);
} else {
  for (const caminho of lista) {
    try {
      // Se o controller se esquecer de responder, desiste ao fim de quatro segundos.
      const resposta = await fetch(API + caminho, { signal: AbortSignal.timeout(4000) });
      // Uma lista escreve-se com um elemento por linha, para se ler melhor.
      const texto = (await resposta.text()).replaceAll("},{", "},\n        {");
      console.log(`GET ${caminho}\n   ${resposta.status} ${texto}`);
    } catch (erro) {
      console.log(`GET ${caminho}`);
      if (erro.name !== "TimeoutError") {
        console.error("A API não está a responder. Liga-a noutro terminal, com npm run dev, ou lê o erro que lá está.");
        break;
      }
      console.log("   sem resposta em quatro segundos: o controller chegou a responder?");
    }
  }
}
