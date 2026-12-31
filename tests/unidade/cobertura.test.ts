import { describe, expect, it } from "vitest";
import { calcularCobertura, type ItemCobertura } from "@/lib/domain/cobertura";

const p = (chave: string) => ({ chave, nome: chave.toUpperCase(), logo: null });
const item = (id: number, assinatura: string[], gratis: string[] = []): ItemCobertura => ({
  tipo: "filme",
  id,
  assinatura: assinatura.map(p),
  gratis: gratis.map(p),
});

describe("calcularCobertura", () => {
  it("ordena pelo que a assinatura acrescenta, e não pelo total", () => {
    // "a" tem mais títulos, mas quem já assina "b" ganha mais com "c".
    const r = calcularCobertura(
      [item(1, ["a", "b"]), item(2, ["a", "b"]), item(3, ["a", "b"]), item(4, ["c"]), item(5, ["c"]), item(6, ["a"])],
      ["b"],
    );
    expect(r.melhorEscolha?.plataforma.chave).toBe("c");
    expect(r.melhorEscolha?.novos).toEqual(["filme-4", "filme-5"]);
    expect(r.jaCobertos).toHaveLength(3);
  });

  it("conta título gratuito como já coberto", () => {
    const r = calcularCobertura([item(1, ["a"], ["livre"])], []);
    expect(r.jaCobertos).toEqual(["filme-1"]);
    expect(r.melhorEscolha).toBeNull();
  });

  it("separa o que não está em nenhum streaming", () => {
    const r = calcularCobertura([item(1, []), item(2, ["a"])], []);
    expect(r.semAssinatura).toEqual(["filme-1"]);
  });

  it("só indica dupla quando ela cobre mais do que a melhor sozinha", () => {
    expect(calcularCobertura([item(1, ["a", "b"]), item(2, ["a"])], []).melhorDupla).toBeNull();
    const r = calcularCobertura([item(1, ["a"]), item(2, ["a"]), item(3, ["b"])], []);
    expect(r.melhorDupla?.plataformas.map((x) => x.chave)).toEqual(["a", "b"]);
    expect(r.melhorDupla?.novos).toHaveLength(3);
  });

  it("divide o preço pelos títulos novos, ou por todos se já assina", () => {
    const itens = [item(1, ["a", "b"]), item(2, ["a", "b"]), item(3, ["a"])];
    const custo = (assinadas: string[]) =>
      calcularCobertura(itens, assinadas, { a: 30 }).linhas.find((l) => l.plataforma.chave === "a")
        ?.custoPorTitulo;
    expect(custo([])).toBe(10);
    expect(custo(["a"])).toBe(10);
    expect(custo(["b"])).toBe(30);
  });

  it("desempata pelo menor custo por título", () => {
    const r = calcularCobertura([item(1, ["a"]), item(2, ["b"])], [], { a: 50, b: 20 });
    expect(r.melhorEscolha?.plataforma.chave).toBe("b");
  });

  it("aceita lista vazia", () => {
    expect(calcularCobertura([], [])).toMatchObject({ total: 0, linhas: [], melhorDupla: null });
  });
});
