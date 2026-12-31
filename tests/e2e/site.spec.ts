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

test("busca por nome e por filtros", async ({ page }) => {
  await page.goto("/buscar");
  const campo = page.getByRole("searchbox");
  await campo.fill("farol");
  await campo.press("Enter");
  await expect(page).toHaveURL(/q=farol/);
  await expect(page.getByRole("link", { name: /O Último Farol/ })).toBeVisible();
  await expect(page.getByLabel("Gênero")).toHaveCount(0);

  await page.goto("/buscar");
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
  await expect(page.getByText("Você já assina")).toBeVisible();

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
  for (const caminho of ["/", "/buscar", "/filme/5", "/escolher", "/meus-streamings", "/sobre"]) {
    const resposta = await page.goto(caminho);
    expect(await resposta?.text()).not.toContain("token-de-teste");
    await page.waitForLoadState("networkidle");
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra, caminho).toBeLessThanOrEqual(0);
  }
});
