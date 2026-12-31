import { describe, expect, it } from "vitest";
import { alternarDuvida, avaliar, definirPreco, lerEstado, marcar, VAZIO } from "@/lib/store/estado";

const t = { tipo: "filme", id: 1, nome: "A", ano: 2020, poster: null } as const;

describe("lista", () => {
  it("marca, muda de situação e desmarca", () => {
    const quero = marcar(VAZIO, t, "quero", 1);
    expect(quero.lista[0].situacao).toBe("quero");
    const vi = marcar(quero, t, "vi", 2);
    expect(vi.lista).toHaveLength(1);
    expect(vi.lista[0]).toMatchObject({ situacao: "vi", adicionadoEm: 1 });
    expect(marcar(vi, t, "vi", 3).lista).toEqual([]);
  });

  it("dar nota marca como visto, e voltar para quero ver apaga a nota", () => {
    const avaliado = avaliar(marcar(VAZIO, t, "quero", 1), t, 4, 2);
    expect(avaliado.lista[0]).toMatchObject({ situacao: "vi", minhaNota: 4 });
    expect(avaliar(avaliado, t, 5, 3).lista[0].minhaNota).toBe(5);
    expect(marcar(avaliado, t, "quero", 3).lista[0].minhaNota).toBeNull();
  });

  it("compara no máximo quatro títulos", () => {
    let e = VAZIO;
    for (let id = 1; id <= 5; id++) e = alternarDuvida(e, { tipo: "filme", id });
    expect(e.duvida).toHaveLength(4);
    expect(alternarDuvida(e, { tipo: "filme", id: 1 }).duvida).toHaveLength(3);
  });

  it("apaga preço vazio", () => {
    const e = definirPreco(VAZIO, "netflix", 20.9);
    expect(e.precos).toEqual({ netflix: 20.9 });
    expect(definirPreco(e, "netflix", null).precos).toEqual({});
  });
});

describe("lerEstado", () => {
  it("volta ao vazio com texto quebrado", () => {
    for (const ruim of [null, "", "{", "null", "[]", "3"]) expect(lerEstado(ruim)).toEqual(VAZIO);
  });

  it("aproveita só o que é válido", () => {
    const e = lerEstado(
      JSON.stringify({
        lista: [{ ...t, situacao: "vi", minhaNota: 9 }, { tipo: "livro", id: 1, nome: "x" }, null],
        plataformas: ["netflix", 3, "netflix"],
        precos: { netflix: 10, ruim: "x", negativo: -1 },
        duvida: ["filme-1", "<script>"],
      }),
    );
    expect(e.lista).toHaveLength(1);
    expect(e.lista[0].minhaNota).toBeNull();
    expect(e.plataformas).toEqual(["netflix"]);
    expect(e.precos).toEqual({ netflix: 10 });
    expect(e.duvida).toEqual(["filme-1"]);
  });
});
