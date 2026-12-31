import "server-only";
import { cacheLife } from "next/cache";
import { idsDoGenero } from "@/lib/domain/generos";
import { agrupar, type PlataformaBruta } from "@/lib/domain/plataformas";
import type {
  Disponibilidade,
  Pagina,
  PlataformaCatalogo,
  TipoMidia,
  Titulo,
  TituloDetalhado,
} from "@/lib/domain/types";
import { tmdb, type Parametros } from "./cliente";
import { mapearDetalhe, mapearDisponibilidade, mapearMisto, mapearTitulo, PAIS } from "./mapear";
import type { TmdbDetalhe, TmdbOndeVer, TmdbPagina } from "./types";

const rota = (tipo: TipoMidia) => (tipo === "filme" ? "movie" : "tv");
// O TMDB recusa páginas acima de 500.
const ULTIMA_PAGINA = 500;
const VAZIA: Pagina<Titulo> = { itens: [], pagina: 1, totalPaginas: 0 };

export async function emAlta(): Promise<Titulo[]> {
  "use cache: remote";
  cacheLife("hours");
  const dados = await tmdb<TmdbPagina>("/trending/all/week");
  return mapearMisto(dados?.results ?? []);
}

export async function detalhes(tipo: TipoMidia, id: number): Promise<TituloDetalhado | null> {
  "use cache: remote";
  cacheLife("hours");
  const extras = tipo === "filme" ? "release_dates" : "content_ratings";
  const dados = await tmdb<TmdbDetalhe>(`/${rota(tipo)}/${id}`, {
    append_to_response: `videos,credits,recommendations,watch/providers,${extras}`,
    include_video_language: "pt,en,null",
  });
  return dados && mapearDetalhe(dados, tipo);
}

export async function ondeVer(tipo: TipoMidia, id: number): Promise<Disponibilidade | null> {
  "use cache: remote";
  cacheLife("hours");
  const dados = await tmdb<{ results: Record<string, TmdbOndeVer | undefined> }>(
    `/${rota(tipo)}/${id}/watch/providers`,
  );
  return dados && mapearDisponibilidade(dados.results[PAIS]);
}

export async function plataformas(): Promise<PlataformaCatalogo[]> {
  "use cache: remote";
  cacheLife("days");
  type Resposta = {
    results: (PlataformaBruta & { display_priorities?: Record<string, number> })[];
  };
  const [filmes, series] = await Promise.all([
    tmdb<Resposta>("/watch/providers/movie", { watch_region: PAIS }),
    tmdb<Resposta>("/watch/providers/tv", { watch_region: PAIS }),
  ]);
  const ordem = (p: Resposta["results"][number]) => p.display_priorities?.[PAIS] ?? 999;
  return agrupar(
    [...(filmes?.results ?? []), ...(series?.results ?? [])].sort((a, b) => ordem(a) - ordem(b)),
  );
}

export interface FiltrosDescoberta {
  /** Basta ter um destes gêneros. */
  generos?: readonly number[];
  ano?: number;
  notaMin?: number;
  votosMin?: number;
  duracaoMax?: number | null;
  classificacaoMax?: string;
  /** Chaves de plataformas. Vazio significa qualquer uma. */
  plataformas?: readonly string[];
  /** Só o que está incluído em assinatura ou é gratuito. */
  soIncluidos?: boolean;
  ordem?: "popularidade" | "nota" | "recentes";
  pagina?: number;
}

export async function descobrir(
  tipo: TipoMidia,
  filtros: FiltrosDescoberta,
): Promise<Pagina<Titulo>> {
  const { plataformas: chaves = [], soIncluidos, ...resto } = filtros;
  const parametros: Parametros = {};
  if (chaves.length > 0) {
    const ids = (await plataformas()).filter((p) => chaves.includes(p.chave)).flatMap((p) => p.ids);
    // Nenhuma chave reconhecida: melhor não achar nada do que ignorar o filtro.
    if (ids.length === 0) return VAZIA;
    parametros.with_watch_providers = ids.sort((a, b) => a - b).join("|");
  }
  if (chaves.length > 0 || soIncluidos) {
    parametros.watch_region = PAIS;
    parametros.with_watch_monetization_types = "flatrate|free|ads";
  }

  const campoData = tipo === "filme" ? "primary_release_date" : "first_air_date";
  const campoAno = tipo === "filme" ? "primary_release_year" : "first_air_date_year";
  const ordem = resto.ordem ?? "popularidade";
  parametros.sort_by = {
    popularidade: "popularity.desc",
    nota: "vote_average.desc",
    recentes: `${campoData}.desc`,
  }[ordem];
  parametros.with_genres = resto.generos?.join("|");
  parametros[campoAno] = resto.ano;
  parametros["vote_average.gte"] = resto.notaMin;
  // Ordenar por nota sem um mínimo de votos traz títulos com um único voto 10.
  parametros["vote_count.gte"] =
    resto.votosMin ?? { popularidade: undefined, nota: 300, recentes: 20 }[ordem];
  if (resto.duracaoMax) {
    parametros["with_runtime.gte"] = 1;
    parametros["with_runtime.lte"] = resto.duracaoMax;
  }
  if (resto.classificacaoMax && tipo === "filme") {
    parametros.certification_country = PAIS;
    parametros["certification.lte"] = resto.classificacaoMax;
  }
  parametros.include_adult = "false";
  parametros.page = Math.min(resto.pagina ?? 1, ULTIMA_PAGINA);
  return consultar(`/discover/${rota(tipo)}`, parametros, tipo);
}

export async function pesquisar(
  texto: string,
  tipo: TipoMidia | null,
  ano: number | undefined,
  pagina: number,
): Promise<Pagina<Titulo>> {
  const parametros: Parametros = { query: texto, include_adult: "false", page: pagina };
  if (tipo) parametros[tipo === "filme" ? "primary_release_year" : "first_air_date_year"] = ano;
  const resultado = await consultar(`/search/${tipo ? rota(tipo) : "multi"}`, parametros, tipo);
  // A busca mista do TMDB não aceita ano, então o filtro é aplicado aqui.
  return tipo || !ano
    ? resultado
    : { ...resultado, itens: resultado.itens.filter((t) => t.ano === ano) };
}

async function consultar(
  caminho: string,
  parametros: Parametros,
  tipo: TipoMidia | null,
): Promise<Pagina<Titulo>> {
  "use cache: remote";
  cacheLife("hours");
  const dados = await tmdb<TmdbPagina>(caminho, parametros);
  if (!dados) return VAZIA;
  return {
    itens: tipo ? dados.results.map((r) => mapearTitulo(r, tipo)) : mapearMisto(dados.results),
    pagina: dados.page,
    totalPaginas: Math.min(dados.total_pages, ULTIMA_PAGINA),
  };
}

export const generosParaBusca = (slug: string | undefined, tipo: TipoMidia) =>
  slug ? idsDoGenero(slug, tipo) : undefined;
