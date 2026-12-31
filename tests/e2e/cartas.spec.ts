import { expect, test, type Browser, type Page } from "@playwright/test";

const carta = (page: Page) => page.locator(".carta:not([inert])").getByRole("article");
const nomeDaCarta = async (page: Page) => (await carta(page).getByRole("heading").textContent()) ?? "";

/** Arrasta a carta com o ponteiro, como quem usa o dedo. */
async function arrastar(page: Page, dx: number, dy: number) {
  const area = (await carta(page).boundingBox())!;
  const x = area.x + area.width / 2;
  const y = area.y + 110;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 });
  await page.mouse.move(x + dx, y + dy, { steps: 4 });
  await page.mouse.up();
}

test("arrastar guarda, passa e compara, e dá para desfazer", async ({ page }) => {
  await page.goto("/descobrir");
  const primeira = await nomeDaCarta(page);
  await expect(carta(page).getByLabel("Sinopse")).toContainText("amizade, coragem");

  // Um arrasto curto não decide nada.
  await arrastar(page, 40, 0);
  await expect(carta(page).getByRole("heading")).toHaveText(primeira);

  await arrastar(page, 160, 0);
  await expect(carta(page).getByRole("heading")).not.toHaveText(primeira);
  const segunda = await nomeDaCarta(page);
  await arrastar(page, -160, 0);
  await expect(carta(page).getByRole("heading")).not.toHaveText(segunda);
  const terceira = await nomeDaCarta(page);
  await arrastar(page, 0, -160);
  await expect(page.getByRole("link", { name: "Ver comparação (1)" })).toBeVisible();

  await page.getByRole("button", { name: "Desfazer a última" }).click();
  await expect(carta(page).getByRole("heading")).toHaveText(terceira);
  await expect(page.getByRole("link", { name: /Ver comparação/ })).toHaveCount(0);

  // O que foi decidido não volta, e o que foi guardado está na lista.
  await page.reload();
  await expect(carta(page).getByRole("heading")).toHaveText(terceira);
  await page.goto("/minha-lista");
  await expect(page.getByRole("heading", { name: primeira, level: 3 })).toBeVisible();
  await expect(page.getByRole("heading", { name: segunda, level: 3 })).toHaveCount(0);
});

test("teclado, filtros e o limite de quatro na comparação", async ({ page, isMobile }) => {
  await page.goto("/descobrir");
  await expect(carta(page)).toBeVisible();
  for (let n = 1; n <= 4; n++) {
    await page.keyboard.press("ArrowUp");
    await expect(page.getByRole("link", { name: `Ver comparação (${n})` })).toBeVisible();
  }
  const quinta = await nomeDaCarta(page);
  await page.getByRole("button", { name: "Comparar", exact: true }).click();
  await expect(page.getByText("A comparação já tem 4 títulos")).toBeVisible();
  await expect(carta(page).getByRole("heading")).toHaveText(quinta);
  await page.keyboard.press("ArrowLeft");
  await expect(carta(page).getByRole("heading")).not.toHaveText(quinta);

  if (isMobile) await page.getByRole("button", { name: "Filtros" }).click();
  await page.getByLabel("Tipo").selectOption("filme");
  await page.getByLabel("Gênero").selectOption("documentario");
  await expect(carta(page).getByRole("heading")).toHaveText("O Colecionador de Mapas");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Você viu todas as cartas")).toBeVisible();
});

test("Escolher reúne o questionário, a seleção e o grupo", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Principal" });
  const escolher = menu.getByRole("link", { name: /escolher/i });
  await escolher.click();
  await page.getByRole("link", { name: "Questionário" }).click();
  await expect(page.getByRole("heading", { name: "O que você quer sentir?" })).toBeVisible();

  // Tocar de novo no menu volta para a escolha.
  await escolher.click();
  await expect(page.getByRole("link", { name: "Em grupo" })).toBeVisible();
  await page.getByRole("link", { name: "Seleção" }).click();
  await expect(carta(page)).toBeVisible();
  await expect(escolher).toHaveAttribute("aria-current", "true");
});

test("o atalho mostra onde ver a comparação", async ({ page }) => {
  await page.goto("/filme/1");
  await page.getByRole("button", { name: "Comparar" }).click();
  await page.getByRole("link", { name: "Ver comparação (1)" }).click();
  await expect(page).toHaveURL(/\/comparar$/);
  await expect(page.getByRole("link", { name: /Ver comparação/ })).toHaveCount(0);
});

test("notas altas criam a lista Para você, com o motivo", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Em alta nesta semana" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Para você" })).toHaveCount(0);

  await page.goto("/filme/2");
  await page.getByRole("button", { name: "5 de 5" }).click();
  await page.goto("/");
  const lista = page.getByRole("region", { name: "Para você" });
  const motivo = lista.getByText("Porque você gostou de Risada Geral").filter({ visible: true });
  await expect(motivo.first()).toBeVisible();
  if (isMobile) {
    // Uma vez só, por inteiro, no alto da lista.
    await expect(motivo).toHaveCount(1);
    expect(await motivo.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
  }
  await expect(lista.getByRole("heading", { name: "Risada Geral" })).toHaveCount(0);
  // Sem streaming no Brasil, não é indicado.
  await expect(lista.getByRole("heading", { name: "Sem Streaming" })).toHaveCount(0);
});

async function novaPessoa(browser: Browser, url: string, nome: string) {
  const contexto = await browser.newContext();
  const page = await contexto.newPage();
  await page.goto(url);
  await page.getByLabel("Como o grupo te chama?").fill(nome);
  await page.getByRole("button", { name: "Entrar no grupo" }).click();
  await expect(carta(page)).toBeVisible();
  return page;
}

test("duas pessoas entram no grupo e dão match", async ({ page, browser, isMobile }) => {
  await page.goto("/grupo");
  await page.getByLabel("Como o grupo te chama?").fill("Ana");
  await page.getByRole("button", { name: "Criar grupo" }).click();
  await expect(page).toHaveURL(/\/grupo\/[a-z2-9]{10}$/);
  await expect(page.getByText("Chame quem vai assistir com você")).toBeVisible();

  const beto = await novaPessoa(browser, page.url(), "Beto");
  await expect(page.getByLabel("Pessoas no grupo")).toContainText("Beto");

  // As duas veem as mesmas cartas, na mesma ordem.
  const primeira = await nomeDaCarta(page);
  expect(await nomeDaCarta(beto)).toBe(primeira);
  await page.getByRole("button", { name: "Topo ver" }).click();
  await beto.getByRole("button", { name: "Passar" }).click();
  await expect(carta(beto).getByRole("heading")).not.toHaveText(primeira);
  await expect(carta(page).getByRole("heading")).not.toHaveText(primeira);
  const segunda = await nomeDaCarta(page);
  await arrastar(page, 160, 0);
  await expect(page.getByLabel("Pessoas no grupo")).toContainText("2 de");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await beto.getByRole("button", { name: "Quero muito" }).click();
  for (const [tela, quem] of [[beto, "Ana e você"], [page, "Beto e você"]] as const) {
    const match = tela.getByRole("dialog", { name: "Deu match!" });
    await expect(match).toContainText(`${quem} querem ver ${segunda}`);
    await expect(match.getByRole("link", { name: "Ver onde assistir" })).toBeVisible();
    if (isMobile && tela === page) {
      const poster = (await match.locator("img").first().boundingBox())!;
      const titulo = (await match.getByRole("heading").boundingBox())!;
      expect(poster.y + poster.height).toBeLessThanOrEqual(titulo.y);
    }
    await match.getByRole("button", { name: "Continuar escolhendo" }).click();
    await expect(tela.getByRole("region", { name: "Deu match" })).toContainText(segunda);
  }

  // Recarregar não comemora de novo; desfazer tira o match para todo mundo.
  await page.reload();
  await expect(page.getByRole("region", { name: "Deu match" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await beto.getByRole("button", { name: "Desfazer a última" }).click();
  await expect(page.getByRole("region", { name: "Deu match" })).toHaveCount(0);
  await beto.context().close();
});

test("o grupo recusa quem não entrou, votos inválidos e códigos inexistentes", async ({ page, request }) => {
  const criado = await request.post("/api/grupo", {
    data: { nome: "Ana", tipo: "filme", plataformas: [] },
  });
  const { codigo, pessoa } = await criado.json();
  const votar = (dados: object) => request.post(`/api/grupo/${codigo}/voto`, { data: dados });
  const grupo = await (await request.get(`/api/grupo/${codigo}`)).text();
  expect(grupo).toContain("Ana");
  expect(grupo).not.toContain(pessoa);

  const outra = "00000000-0000-4000-8000-000000000000";
  const titulo = JSON.parse(grupo).titulos[0];
  expect((await votar({ pessoa: outra, titulo, voto: "sim" })).status()).toBe(403);
  expect((await votar({ pessoa, titulo: "filme-9999", voto: "sim" })).status()).toBe(400);
  expect((await votar({ pessoa, titulo, voto: "talvez" })).status()).toBe(400);
  expect((await votar({ pessoa, titulo, voto: "sim" })).status()).toBe(200);
  expect(
    (await request.post("/api/grupo", { headers: { "content-type": "text/plain" }, data: "{}" })).status(),
  ).toBe(415);

  await page.goto("/grupo/zzzzzzzzzz");
  await expect(page.getByText("Este grupo não existe ou já terminou.")).toBeVisible();
});

test("as métricas contam uma vez por visita e respeitam quem não quer ser medido", async ({ page }) => {
  const eventos: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/metricas")) eventos.push(r.postDataJSON().evento);
  });
  await page.goto("/filme/1");
  await expect.poll(() => [...eventos].sort()).toEqual(["onde-assistir", "visita"]);
  await page.goto("/filme/2");
  await page.waitForLoadState("networkidle");
  expect(eventos).toHaveLength(2);

  const semMedir = await page.context().browser()!.newContext();
  await semMedir.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true }),
  );
  const outra = await semMedir.newPage();
  let enviou = false;
  outra.on("request", (r) => (enviou ||= r.url().endsWith("/api/metricas")));
  await outra.goto("/filme/1");
  await outra.waitForLoadState("networkidle");
  expect(enviou).toBe(false);
  await semMedir.close();

  await page.goto("/numeros");
  await expect(page.getByRole("row", { name: /Visitas/ })).toBeVisible();
});

test("no celular, a carta e os três botões cabem na tela, sem rolar", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.setViewportSize({ width: 347, height: 772 });
  // Repete: o menu pode ser trocado enquanto a página termina de carregar.
  const cabe = () => expect(async () => {
    const menu = (await page.getByRole("navigation", { name: "Principal" }).boundingBox())!;
    const botao = (await page.getByRole("button", { name: "Passar" }).boundingBox())!;
    const area = (await carta(page).boundingBox())!;
    expect(area.y + area.height).toBeLessThan(botao.y);
    expect(botao.y + botao.height).toBeLessThanOrEqual(menu.y);
  }).toPass({ timeout: 5000 });
  await page.goto("/descobrir");
  await expect(carta(page)).toBeVisible();
  await cabe();
  // A sinopse de cinco linhas aparece inteira, sem precisar rolar dentro da carta.
  const sinopse = carta(page).getByLabel("Sinopse");
  expect(await sinopse.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);

  await page.goto("/grupo");
  await page.getByLabel("Como o grupo te chama?").fill("Ana");
  await page.getByRole("button", { name: "Criar grupo" }).click();
  await expect(carta(page)).toBeVisible();
  await cabe();
});
