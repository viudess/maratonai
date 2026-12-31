import type { TipoMidia } from "./types";

/**
 * O TMDB usa listas de gêneros diferentes para filmes e séries.
 * Aqui cada gênero tem um nome só, com os ids equivalentes em cada lista.
 */
export const GENEROS = [
  { slug: "acao", nome: "Ação", filme: [28], serie: [10759] },
  { slug: "animacao", nome: "Animação", filme: [16], serie: [16] },
  { slug: "aventura", nome: "Aventura", filme: [12], serie: [10759] },
  { slug: "comedia", nome: "Comédia", filme: [35], serie: [35] },
  { slug: "crime", nome: "Crime", filme: [80], serie: [80] },
  { slug: "documentario", nome: "Documentário", filme: [99], serie: [99] },
  { slug: "drama", nome: "Drama", filme: [18], serie: [18] },
  { slug: "familia", nome: "Família", filme: [10751], serie: [10751, 10762] },
  { slug: "fantasia", nome: "Fantasia", filme: [14], serie: [10765] },
  { slug: "ficcao-cientifica", nome: "Ficção científica", filme: [878], serie: [10765] },
  { slug: "guerra", nome: "Guerra", filme: [10752], serie: [10768] },
  { slug: "historia", nome: "História", filme: [36], serie: [] },
  { slug: "misterio", nome: "Mistério", filme: [9648], serie: [9648] },
  { slug: "musica", nome: "Música", filme: [10402], serie: [] },
  { slug: "reality", nome: "Reality", filme: [], serie: [10764] },
  { slug: "romance", nome: "Romance", filme: [10749], serie: [] },
  { slug: "suspense", nome: "Suspense", filme: [53], serie: [] },
  { slug: "terror", nome: "Terror", filme: [27], serie: [] },
] as const satisfies readonly {
  slug: string;
  nome: string;
  filme: readonly number[];
  serie: readonly number[];
}[];

export type SlugGenero = (typeof GENEROS)[number]["slug"];

export function idsDoGenero(slug: string, tipo: TipoMidia): readonly number[] {
  return GENEROS.find((g) => g.slug === slug)?.[tipo] ?? [];
}
