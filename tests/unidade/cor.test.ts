import { describe, expect, it } from "vitest";
import { contraste, corDaPasta, corPredominante } from "@/lib/domain/cor";

type RGB = [number, number, number];
const imagem = (...partes: [cor: RGB, quantos: number][]) =>
  partes.flatMap(([cor, n]) => Array.from({ length: n }, () => cor).flat());
const lerHex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;

describe("corPredominante", () => {
  it("escolhe a cor que ocupa mais espaço, sem se perder na sombra", () => {
    const [r, g, b] = corPredominante(
      imagem([[8, 8, 10], 60], [[200, 90, 30], 30], [[30, 90, 200], 10]),
    );
    expect([r, g, b].map(Math.round)).toEqual([200, 90, 30]);
  });

  it("aceita imagem em preto e branco", () => {
    expect(corPredominante(imagem([[100, 100, 100], 10])).map(Math.round)).toEqual([100, 100, 100]);
  });
});

describe("corDaPasta", () => {
  it("mantém texto legível e a pasta visível sobre a página, para qualquer cor", () => {
    for (let r = 0; r <= 255; r += 51)
      for (let g = 0; g <= 255; g += 51)
        for (let b = 0; b <= 255; b += 51) {
          const { fundo, texto } = corDaPasta([r, g, b]);
          expect(contraste(lerHex(fundo), lerHex(texto)), fundo).toBeGreaterThanOrEqual(4.45);
          expect(contraste(lerHex(fundo), [11, 9, 18]), fundo).toBeGreaterThan(1.6);
        }
  });
});
