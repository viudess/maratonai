import { expect, test } from "@playwright/test";

test("do quiz até o título, respeitando tempo e humor", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Quero rir" }).click();
  await page.getByRole("button", { name: /Pouco tempo/ }).click();
  await page.getByRole("button", { name: "Só eu" }).click();
  await page.getByRole("button", { name: "Filme", exact: true }).click();

  const sugestoes = page.getByRole("article");
  await expect(sugestoes).toHaveCount(3);
  await expect(sugestoes.first()).toContainText("Comédia para rir");
  const antes = await sugestoes.getByRole("heading").allTextContents();

  await page.getByRole("button", { name: "Quero outras sugestões" }).click();
  await expect(sugestoes.first().getByRole("heading")).not.toHaveText(antes[0]);
  for (const nome of await sugestoes.getByRole("heading").allTextContents()) {
    expect(antes).not.toContain(nome);
  }

  await sugestoes.first().getByRole("link", { name: "Ver detalhes" }).click();
  await expect(page.getByRole("heading", { name: "Onde assistir no Brasil" })).toBeVisible();
});

test("com crianças, só sugere classificação livre ou 10 anos", async ({ request }) => {
  const r = await request.get("/api/sugestoes?humor=rir&tempo=livre&companhia=criancas&tipo=tanto-faz");
  const sugestoes: { titulo: { nome: string; classificacao: string } }[] = await r.json();
  expect(sugestoes.length).toBeGreaterThan(0);
  for (const s of sugestoes) expect(["L", "10"]).toContain(s.titulo.classificacao);
});

test("busca por nome e por filtros", async ({ page, isMobile }) => {
  await page.goto("/buscar");
  const campo = page.getByRole("searchbox");
  await campo.fill("farol");
  await campo.press("Enter");
  await expect(page).toHaveURL(/q=farol/);
  await expect(page.getByRole("link", { name: /O Último Farol/ })).toBeVisible();
  await expect(page.getByLabel("Gênero")).toHaveCount(0);

  await page.goto("/buscar");
  if (isMobile) await page.getByRole("button", { name: "Mais filtros" }).click();
  await page.getByLabel("Streaming").selectOption({ label: "Globoplay" });
  await page.getByLabel("Tipo").selectOption("serie");
  await page.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(page.getByRole("link", { name: /Bairro dos Ipês/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Protocolo Zero/ })).toHaveCount(0);
  await expect(page.getByLabel("Streaming")).toHaveValue("globoplay");
});

test("streamings e lista alimentam a conta de assinaturas", async ({ page }) => {
  await page.goto("/meus-streamings");
  await page.getByRole("button", { name: "Netflix" }).click();

  for (const caminho of ["/filme/1", "/filme/3", "/filme/7", "/filme/11"]) {
    await page.goto(caminho);
    await page.getByRole("button", { name: "Quero ver" }).click();
  }
  await page.goto("/filme/1");
  await expect(page.locator("#onde").getByText("Você já assina")).toBeVisible();

  await page.goto("/vale-a-pena");
  await expect(page.getByText("Disney Plus acrescenta 2 títulos da sua lista")).toBeVisible();
  await expect(page.getByText("Você já pode ver 1 de 4 títulos.")).toBeVisible();
  const preco = page.getByLabel("Mensalidade de Disney Plus em reais");
  await preco.fill("40");
  await preco.blur();
  await expect(page.getByText(/R\$\s20,00/)).toBeVisible();

  await page.reload();
  await expect(preco).toHaveValue("40");
});

test("lista, nota, sorteio e comparação", async ({ page }) => {
  for (const caminho of ["/filme/1", "/serie/2"]) {
    await page.goto(caminho);
    await page.getByRole("button", { name: "Quero ver" }).click();
    await page.getByRole("button", { name: "Comparar" }).click();
  }
  await page.goto("/minha-lista");
  await page.getByRole("button", { name: "Sortear um" }).click();
  await expect(page.getByText("Hoje é dia de")).toBeVisible();

  await page.getByRole("link", { name: "Ver comparação (2)" }).click();
  await expect(page.getByRole("columnheader", { name: /Protocolo Zero/ })).toBeVisible();
  await page.getByRole("button", { name: "Decidir no sorteio" }).click();
  await expect(page.getByText(/^Deu /)).toBeVisible();

  await page.goto("/filme/1");
  await page.getByRole("button", { name: "4 de 5" }).click();
  await expect(page.getByRole("button", { name: "Já vi" })).toHaveAttribute("aria-pressed", "true");
});

test("erros: título inexistente, consulta inválida e TMDB fora do ar", async ({ page, request }) => {
  await page.goto("/filme/9999");
  await expect(page.getByText("Essa página não existe")).toBeVisible();
  await page.goto("/buscar?q=falhar");
  await expect(page.getByRole("button", { name: "Tentar de novo" })).toBeVisible();

  expect((await request.get("/api/titulos?itens=livro-1")).status()).toBe(400);
  expect((await request.get("/api/sugestoes?humor=xyz")).status()).toBe(400);
});

test("nenhuma página rola para o lado e a chave não vai para o navegador", async ({ page }) => {
  for (const caminho of ["/", "/descobrir", "/grupo", "/numeros", "/buscar", "/filme/5", "/escolher", "/meus-streamings", "/sobre"]) {
    const resposta = await page.goto(caminho);
    expect(await resposta?.text()).not.toMatch(/(token|senha)-de-teste/);
    await page.waitForLoadState("networkidle");
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra, caminho).toBeLessThanOrEqual(0);
  }
});

test("carrossel de pastas: abas, teclado e pasta escondida fora do alcance", async ({ page }) => {
  await page.goto("/");
  const abas = page.getByRole("tab");
  await expect(abas).toHaveCount(6);
  await expect(page.getByRole("heading", { name: "O que você quer sentir hoje?" })).toBeVisible();

  const segunda = (await abas.nth(1).getAttribute("aria-label")) ?? "";
  await abas.nth(1).click();
  await expect(page.getByRole("tabpanel", { name: segunda })).toBeVisible();
  await expect(page.getByRole("tabpanel")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Retomar a troca automática" })).toBeVisible();

  await abas.nth(1).press("ArrowLeft");
  await expect(abas.nth(0)).toBeFocused();
  await page.getByRole("button", { name: "Pasta anterior" }).click();
  await expect(abas.nth(5)).toHaveAttribute("aria-selected", "true");
  await page.getByRole("link", { name: /^Ver (onde assistir|detalhes)/ }).click();
  await expect(page).toHaveURL(/\/filme\/\d+/);
});

test("a troca automática anda sozinha e respeita quem pede menos movimento", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const abas = page.getByRole("tab");
  await expect(abas).toHaveCount(6);
  await expect(page.getByRole("button", { name: "Pausar a troca automática" })).toBeVisible();
  await page.clock.runFor(7500);
  await expect(abas.nth(1)).toHaveAttribute("aria-selected", "true");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: /troca automática/ })).toHaveCount(0);
  await page.clock.runFor(20000);
  await expect(abas.nth(1)).toHaveAttribute("aria-selected", "true");
});

test("listas horizontais avançam por página, sem repetir nem pular", async ({ page, isMobile }) => {
  test.skip(isMobile, "no toque não há setas");
  await page.goto("/");
  const fileira = page.getByRole("region", { name: "Em alta nesta semana" });
  const naTela = () =>
    fileira.getByRole("listitem").evaluateAll((itens) => {
      const area = itens[0].parentElement!.getBoundingClientRect();
      return itens.flatMap((el, i) => {
        const r = el.getBoundingClientRect();
        return r.left >= area.left - 2 && r.right <= area.right + 2 ? [i] : [];
      });
    });
  await expect(fileira.getByRole("img", { name: "Página 1 de 4" })).toBeVisible();
  expect(await naTela()).toEqual([0, 1, 2, 3, 4, 5]);
  await fileira.getByRole("button", { name: /^Avançar/ }).click();
  await expect.poll(naTela).toEqual([6, 7, 8, 9, 10, 11]);
  await fileira.getByRole("button", { name: /^Voltar/ }).click();
  await expect.poll(naTela).toEqual([0, 1, 2, 3, 4, 5]);
});

test("o filme apontado ganha uma borda por cima do pôster", async ({ page, isMobile }) => {
  test.skip(isMobile, "no toque não há ponteiro");
  await page.goto("/");
  const cartao = page.getByRole("region", { name: "Em alta nesta semana" }).getByRole("link").nth(1);
  const borda = () =>
    cartao
      .locator("div")
      .first()
      .evaluate((el) => getComputedStyle(el, "::after").boxShadow.includes("0px 0px 0px 4px inset"));
  await cartao.scrollIntoViewIfNeeded();
  expect(await borda()).toBe(false);
  await cartao.hover();
  await expect.poll(borda).toBe(true);
});

test("no celular, textos e listas longos abrem com um toque", async ({ page, isMobile }) => {
  await page.goto("/filme/1");
  const sinopse = page.getByText("O Último Farol acompanha pessoas");
  const elenco = page.getByRole("listitem").filter({ hasText: /Personagem \d/ });
  const mais = page.getByRole("button", { name: /^Mostrar mais/ });
  await expect(sinopse).toBeVisible();
  await expect(elenco).toHaveCount(isMobile ? 4 : 6);
  if (!isMobile) return expect(mais).toHaveCount(0);

  const altura = async () => (await sinopse.boundingBox())!.height;
  const fechada = await altura();
  await page.getByRole("button", { name: "Mostrar mais (sinopse)" }).click();
  expect(await altura()).toBeGreaterThan(fechada);
  await page.getByRole("button", { name: "Mostrar menos (sinopse)" }).click();
  expect(await altura()).toBe(fechada);

  await page.getByRole("button", { name: "Mostrar mais 2 (elenco)" }).click();
  await expect(elenco).toHaveCount(6);

  // Na busca, os resultados vêm antes dos filtros.
  await page.goto("/buscar?tipo=filme");
  await expect(page.getByLabel("Gênero")).toBeHidden();
  await page.getByRole("button", { name: "Mais filtros (1)" }).click();
  await expect(page.getByLabel("Gênero")).toBeVisible();
});

test("de qualquer página dá para voltar ao início", async ({ page, isMobile }) => {
  const menu = page.getByRole("navigation", { name: "Principal" });
  await page.goto("/buscar?tipo=filme");
  await page.locator("main a[href='/filme/1']").first().click();
  await expect(page).toHaveURL(/\/filme\/1$/);
  if (isMobile) {
    // A seta volta para a busca do jeito que estava.
    await page.getByRole("link", { name: "Voltar" }).click();
    await expect(page).toHaveURL(/\/buscar\?tipo=filme$/);
    await expect(page.getByRole("link", { name: "Voltar" })).toHaveCount(0);
  }
  await menu.getByRole("link", { name: "Início" }).click();
  await expect(page).toHaveURL(/3100\/$/);
  await expect(menu.getByRole("link", { name: "Início" })).toHaveAttribute("aria-current", "page");
});

test("no celular, quem chega por um link volta pela seta", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/filme/1");
  await page.getByRole("link", { name: "Voltar" }).click();
  await expect(page).toHaveURL(/3100\/$/);
  await page.goto("/descobrir");
  await page.getByRole("link", { name: "Voltar" }).click();
  await expect(page).toHaveURL(/\/escolher$/);
});

test("no celular, a conta de assinaturas fica em Streamings", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/meus-streamings");
  await page.getByRole("link", { name: "Vale a pena assinar?" }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/vale-a-pena$/);
});
