import { describe, expect, it } from "vitest";
import { juntarNomes, montarGrupo } from "@/lib/domain/grupo";
import { diaDe, porcento, somar, ultimosDias } from "@/lib/domain/metricas";
import { indicar, motivoDe, motivoGeral } from "@/lib/domain/para-voce";
import type { Titulo } from "@/lib/domain/types";
import { alternarDuvida, decidir, decididos, desfazer, VAZIO } from "@/lib/store/estado";

const campos = (votos: Record<string, string>, pessoas = "abc") => ({
  titulos: "filme-1,filme-2,serie-3",
  ...Object.fromEntries([...pessoas].map((p) => [`p:${p}`, p.toUpperCase()])),
  ...votos,
});

describe("grupo", () => {
  it("dá match só quando todos os que votaram gostaram", () => {
    const g = montarGrupo(
      campos({ "v:a:filme-1": "sim", "v:b:filme-1": "super", "v:a:filme-2": "sim", "v:b:filme-2": "nao" }),
      "a",
    );
    // C entrou, mas ainda não votou.
    expect(g.matches).toEqual([{ titulo: "filme-1", gostaram: 2, supers: 1 }]);
    expect(g.meus).toEqual({ "filme-1": "sim", "filme-2": "sim" });
    expect(g.pessoas).toEqual([
      { nome: "A", votos: 2, eu: true },
      { nome: "B", votos: 2, eu: false },
      { nome: "C", votos: 0, eu: false },
    ]);
  });

  it("sem unanimidade, mostra o que mais gente quer", () => {
    const g = montarGrupo(
      campos({ "v:a:filme-1": "sim", "v:b:filme-1": "sim", "v:c:filme-1": "nao" }),
      null,
    );
    expect(g.matches).toEqual([]);
    expect(g.quase).toEqual([{ titulo: "filme-1", gostaram: 2, supers: 0 }]);
  });

  it("uma pessoa sozinha não dá match, e votos estranhos são ignorados", () => {
    const g = montarGrupo(campos({ "v:a:filme-1": "super", "v:a:filme-2": "x", "v:a:filme-9": "sim" }, "a"), "a");
    expect(g.matches).toEqual([]);
    expect(g.pessoas[0].votos).toBe(1);
  });

  it("junta os nomes com você no fim", () => {
    const p = (nome: string, eu = false) => ({ nome, votos: 1, eu });
    expect(juntarNomes([p("Eu", true), p("Ana"), p("Beto")])).toBe("Ana, Beto e você");
    expect(juntarNomes([p("Ana")])).toBe("Ana");
  });
});

describe("decisões em Descobrir", () => {
  const t = { tipo: "filme", id: 1, nome: "A", ano: 2020, poster: null } as const;

  it("guarda, passa e compara, e desfazer volta ao começo", () => {
    expect(decidir(VAZIO, t, "sim", 1).lista[0].situacao).toBe("quero");
    const comparado = decidir(VAZIO, t, "super", 1);
    expect(comparado.lista).toHaveLength(1);
    expect(comparado.duvida).toEqual(["filme-1"]);
    for (const voto of ["sim", "nao", "super"] as const) {
      const e = decidir(VAZIO, t, voto, 1);
      expect(decididos(e).has("filme-1")).toBe(true);
      expect(desfazer(e, t)).toEqual(VAZIO);
    }
  });

  it("não tira da comparação o que já estava lá", () => {
    expect(decidir(alternarDuvida(VAZIO, t), t, "super", 1).duvida).toEqual(["filme-1"]);
  });
});

describe("para você", () => {
  const t = (id: number, nota = 7): Titulo => ({
    tipo: "filme", id, nome: `T${id}`, ano: 2020, poster: null, fundo: null,
    sinopse: "", nota, votos: 5000, popularidade: 1, generoIds: [],
  });

  it("parecido com vários favoritos sobe; com algo ruim, desce", () => {
    const lista = indicar(
      [{ nome: "X", parecidos: [t(1, 7.5), t(2), t(3, 8)] }, { nome: "Y", parecidos: [t(2)] }],
      [{ nome: "Z", parecidos: [t(3, 8)] }],
    );
    expect(lista.map((i) => i.titulo.id)).toEqual([2, 1, 3]);
    expect(motivoDe(lista[0].por)).toBe("Porque você gostou de X e Y");
  });

  it("o motivo da lista cita cada favorito uma vez", () => {
    const de = (...por: string[]) => ({ titulo: t(1), por });
    expect(motivoGeral([de("X"), de("X")])).toBe("Porque você gostou de X");
    expect(motivoGeral([de("X", "Y"), de("Y")])).toBe("Porque você gostou de X e Y");
    expect(motivoGeral([de("X", "Y"), de("Z")])).toBe("Porque você gostou de X, Y e mais 1 título");
    expect(motivoGeral([de("X", "Y", "Z", "W")])).toBe("Porque você gostou de X, Y e mais 2 títulos");
  });
});

describe("métricas", () => {
  it("usa o dia de Brasília", () => {
    expect(diaDe(new Date("2026-01-01T02:00:00Z"))).toBe("2025-12-31");
    expect(ultimosDias(new Date("2026-03-02T12:00:00Z"), 3)).toEqual(["2026-03-02", "2026-03-01", "2026-02-28"]);
  });

  it("soma os dias, ignora o que não conhece e não divide por zero", () => {
    const t = somar([{ visita: "2" }, { visita: "3", outro: "9" }, {}]);
    expect(t.visita).toBe(5);
    expect(t.descobrir).toBe(0);
    expect(porcento(1, 0)).toBe("sem dados");
    expect(porcento(1, 3)).toBe("33%");
  });
});
