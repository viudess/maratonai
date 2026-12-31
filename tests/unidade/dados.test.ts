import { describe, expect, it } from "vitest";
import { lerBusca, urlBusca } from "@/lib/domain/busca";
import { duracao } from "@/lib/domain/formato";
import { intercalar } from "@/lib/domain/intercalar";
import { agrupar, chaveDe } from "@/lib/domain/plataformas";
import { lerRef } from "@/lib/domain/types";
import { mapearDetalhe, mapearDisponibilidade, mapearMisto } from "@/lib/tmdb/mapear";

const bruta = (provider_id: number, provider_name: string) => ({ provider_id, provider_name, logo_path: null });

describe("plataformas", () => {
  it("junta planos com anúncios, mas não canais vendidos à parte", () => {
    const r = agrupar([
      bruta(8, "Netflix"),
      bruta(1796, "Netflix Standard with Ads"),
      bruta(1899, "HBO Max"),
      bruta(1825, "HBO Max Amazon Channel"),
    ]);
    expect(r.map((p) => [p.chave, p.ids])).toEqual([
      ["netflix", [8, 1796]],
      ["hbo-max", [1899]],
      ["hbo-max-amazon-channel", [1825]],
    ]);
  });

  it("gera chaves estáveis", () => {
    expect(chaveDe("Disney+")).toBe(chaveDe("Disney Plus"));
    expect(chaveDe("Telecine Ação")).toBe("telecine-acao");
  });

  it("não chama de grátis o plano com anúncios de um serviço pago", () => {
    const d = mapearDisponibilidade({
      flatrate: [bruta(8, "Netflix")],
      ads: [bruta(1796, "Netflix Standard with Ads"), bruta(300, "Pluto TV")],
    });
    expect(d.streaming.map((p) => p.chave)).toEqual(["netflix"]);
    expect(d.gratis.map((p) => p.chave)).toEqual(["pluto-tv"]);
  });
});

describe("mapeamento do TMDB", () => {
  it("aguenta resposta com campos faltando", () => {
    expect(mapearDetalhe({ id: 5 }, "serie")).toMatchObject({
      nome: "Sem título", ano: null, duracao: null, classificacao: null, trailer: null, elenco: [],
    });
  });

  it("prefere trailer em português e usa a classificação do Brasil", () => {
    const t = mapearDetalhe(
      {
        id: 1,
        videos: {
          results: [
            { key: "en", site: "YouTube", type: "Trailer", official: true, iso_639_1: "en" },
            { key: "pt", site: "YouTube", type: "Trailer", iso_639_1: "pt" },
            { key: "vimeo", site: "Vimeo", type: "Trailer" },
          ],
        },
        release_dates: {
          results: [
            { iso_3166_1: "US", release_dates: [{ certification: "PG-13" }] },
            { iso_3166_1: "BR", release_dates: [{ certification: "" }, { certification: "14" }] },
          ],
        },
      },
      "filme",
    );
    expect(t.trailer).toBe("pt");
    expect(t.classificacao).toBe("14");
  });

  it("traduz os gêneros que vêm em inglês", () => {
    const genres = [{ id: 10765, name: "Sci-Fi & Fantasy" }, { id: 18, name: "Drama" }];
    expect(mapearDetalhe({ id: 1, genres }, "serie").generos).toEqual([
      "Ficção científica e fantasia",
      "Drama",
    ]);
  });

  it("descarta pessoas dos resultados mistos", () => {
    const r = mapearMisto([
      { id: 1, media_type: "person" },
      { id: 2, media_type: "tv", name: "Série" },
    ]);
    expect(r.map((t) => t.tipo)).toEqual(["serie"]);
  });
});

describe("busca", () => {
  it("ignora valores inválidos da URL", () => {
    expect(
      lerBusca({ q: ["  oi ", "x"], tipo: "livro", genero: "xyz", ano: "12", nota: "99", pagina: "-1", plataforma: "a b", ordem: "?" }),
    ).toMatchObject({
      texto: "oi", tipo: null, genero: undefined, ano: undefined, nota: undefined, pagina: 1, plataforma: undefined, ordem: "popularidade",
    });
  });

  it("volta à mesma busca depois de virar URL", () => {
    const b = lerBusca({ tipo: "filme", genero: "acao", nota: "7", plataforma: "netflix", ordem: "nota", pagina: "3" });
    const url = new URL(urlBusca(b), "http://x");
    expect(lerBusca(Object.fromEntries(url.searchParams))).toEqual(b);
  });
});

describe("utilidades", () => {
  it("formata duração", () => {
    expect([45, 60, 125].map(duracao)).toEqual(["45 min", "1h", "2h05"]);
  });
  it("valida referências", () => {
    expect(lerRef("filme-12")).toEqual({ tipo: "filme", id: 12 });
    for (const ruim of ["filme-0", "serie-../x", "livro-1", "filme-1e3"]) expect(lerRef(ruim)).toBeNull();
  });
  it("intercala listas de tamanhos diferentes", () => {
    expect(intercalar([1, 2, 3], [9])).toEqual([1, 9, 2, 3]);
  });
});
