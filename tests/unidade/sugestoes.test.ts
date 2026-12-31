import { describe, expect, it } from "vitest";
import { criterios, motivos, notaPonderada, pontuar, serve, type Respostas } from "@/lib/domain/sugestoes";
import { SEM_DISPONIBILIDADE, type TituloDetalhado } from "@/lib/domain/types";

const respostas: Respostas = { humor: "rir", tempo: "curto", companhia: "sozinho", tipo: "filme" };
const netflix = { chave: "netflix", nome: "Netflix", logo: null };

const titulo = (mudancas: Partial<TituloDetalhado> = {}): TituloDetalhado => ({
  tipo: "filme", id: 1, nome: "Teste", ano: 2024, poster: null, fundo: null, sinopse: "",
  nota: 8, votos: 1000, popularidade: 1, generoIds: [35], nomeOriginal: "Teste", chamada: "",
  duracao: 90, generos: ["Comédia"], classificacao: "12", trailer: null, autoria: [], elenco: [],
  temporadas: [], parecidos: [],
  disponibilidade: { ...SEM_DISPONIBILIDADE, streaming: [netflix] },
  ...mudancas,
});

describe("serve", () => {
  it("respeita a duração pedida e recusa duração desconhecida", () => {
    expect(serve(titulo({ duracao: 95 }), respostas, [])).toBe(true);
    expect(serve(titulo({ duracao: 96 }), respostas, [])).toBe(false);
    expect(serve(titulo({ duracao: null }), respostas, [])).toBe(false);
    expect(serve(titulo({ duracao: null }), { ...respostas, tempo: "livre" }, [])).toBe(true);
  });

  it("com crianças, só aceita classificação conhecida até 10 anos", () => {
    const r = { ...respostas, companhia: "criancas" } as const;
    for (const c of ["L", "AL", "10", "A10"]) expect(serve(titulo({ classificacao: c }), r, [])).toBe(true);
    for (const c of ["12", "18", null]) expect(serve(titulo({ classificacao: c }), r, [])).toBe(false);
  });

  it("exige estar em um streaming da pessoa, quando ela informou algum", () => {
    expect(serve(titulo(), respostas, ["netflix"])).toBe(true);
    expect(serve(titulo(), respostas, ["globoplay"])).toBe(false);
    expect(serve(titulo({ disponibilidade: SEM_DISPONIBILIDADE }), respostas, [])).toBe(false);
  });
});

describe("pontuação", () => {
  it("não deixa poucos votos vencerem muitos", () => {
    expect(notaPonderada({ nota: 10, votos: 3 })).toBeLessThan(notaPonderada({ nota: 8, votos: 5000 }));
  });

  it("favorece quem combina com o humor", () => {
    expect(pontuar(titulo(), respostas)).toBeGreaterThan(pontuar(titulo({ generoIds: [18] }), respostas));
  });
});

describe("animação", () => {
  it("perde para um drama parecido, mas não quando há crianças", () => {
    const drama = titulo({ generoIds: [18] });
    const anime = titulo({ generoIds: [18, 16], nota: 8.4 });
    const r = { ...respostas, humor: "emocionar" } as const;
    expect(pontuar(anime, r)).toBeLessThan(pontuar(drama, r));
    const comCriancas = { ...r, companhia: "criancas" } as const;
    expect(pontuar(anime, comCriancas)).toBeGreaterThan(pontuar(drama, comCriancas));
  });
});

describe("criterios", () => {
  it("com crianças, busca por gênero infantil e limita a classificação", () => {
    expect(criterios({ ...respostas, companhia: "criancas", humor: "tensao" }, "filme")).toEqual({
      generos: [10751, 16], duracaoMax: 95, classificacaoMax: "10",
    });
  });
});

describe("motivos", () => {
  it("só cita o que é verdade para o título", () => {
    expect(motivos(titulo(), respostas, ["netflix"])).toEqual([
      "Comédia para rir",
      "Você já assina: Netflix",
      "Cabe no seu tempo: 90 min",
      "Muito bem avaliado: nota 8,0",
    ]);
    expect(motivos(titulo({ generoIds: [18], nota: 6 }), { ...respostas, tempo: "livre" }, [])).toEqual([
      "Disponível em: Netflix",
    ]);
  });
});
