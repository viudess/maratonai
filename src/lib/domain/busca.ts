import { GENEROS } from "./generos";
import type { TipoMidia } from "./types";

export const CLASSIFICACOES = ["L", "10", "12", "14", "16"] as const;
export const ORDENS = { popularidade: "Mais populares", nota: "Melhor nota", recentes: "Mais recentes" };
export const NOTAS = [6, 7, 8];
export const DURACOES = [30, 60, 100, 120, 150];

export interface Busca {
  texto: string;
  tipo: TipoMidia | null;
  genero?: string;
  ano?: number;
  nota?: number;
  duracao?: number;
  classificacao?: string;
  plataforma?: string;
  ordem: keyof typeof ORDENS;
  pagina: number;
}

type Parametros = Record<string, string | string[] | undefined>;

/** Lê a URL da busca e ignora valores que não fazem sentido. */
export function lerBusca(p: Parametros): Busca {
  const texto = (nome: string) => {
    const v = p[nome];
    return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
  };
  const inteiro = (nome: string, min: number, max: number) => {
    const n = Number(texto(nome));
    return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
  };
  const umDe = <T extends string>(nome: string, opcoes: readonly T[]) =>
    opcoes.find((o) => o === texto(nome));

  return {
    texto: texto("q").slice(0, 100),
    tipo: umDe<TipoMidia>("tipo", ["filme", "serie"]) ?? null,
    genero: umDe("genero", GENEROS.map((g) => g.slug)),
    ano: inteiro("ano", 1880, 2100),
    nota: inteiro("nota", 1, 10),
    duracao: inteiro("duracao", 1, 600),
    classificacao: umDe("classificacao", CLASSIFICACOES),
    plataforma: /^[a-z0-9-]{1,80}$/.exec(texto("plataforma"))?.[0],
    ordem: umDe("ordem", Object.keys(ORDENS) as (keyof typeof ORDENS)[]) ?? "popularidade",
    pagina: inteiro("pagina", 1, 500) ?? 1,
  };
}

export function urlBusca(b: Busca): string {
  const p = new URLSearchParams();
  const por = (nome: string, valor: string | number | null | undefined) => {
    if (valor) p.set(nome, String(valor));
  };
  por("q", b.texto);
  por("tipo", b.tipo);
  por("genero", b.genero);
  por("ano", b.ano);
  por("nota", b.nota);
  por("duracao", b.duracao);
  por("classificacao", b.classificacao);
  por("plataforma", b.plataforma);
  if (b.ordem !== "popularidade") por("ordem", b.ordem);
  if (b.pagina > 1) por("pagina", b.pagina);
  return p.size ? `/buscar?${p}` : "/buscar";
}
