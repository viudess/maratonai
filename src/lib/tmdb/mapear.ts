import { agrupar, semIds, type PlataformaBruta } from "@/lib/domain/plataformas";
import {
  SEM_DISPONIBILIDADE,
  type Disponibilidade,
  type TipoMidia,
  type Titulo,
  type TituloDetalhado,
} from "@/lib/domain/types";
import type { TmdbDetalhe, TmdbOndeVer, TmdbResumo } from "./types";

export const PAIS = "BR";

/** Gêneros de séries que o TMDB devolve em inglês mesmo na resposta em português. */
const TRADUCOES: Record<string, string> = {
  "Action & Adventure": "Ação e aventura",
  Kids: "Infantil",
  News: "Notícias",
  "Sci-Fi & Fantasy": "Ficção científica e fantasia",
  Soap: "Novela",
  Talk: "Entrevistas",
  "War & Politics": "Guerra e política",
};

const anoDe = (data?: string | null) => {
  const ano = Number(data?.slice(0, 4));
  return ano > 0 ? ano : null;
};

export function mapearTitulo(bruto: TmdbResumo, tipo: TipoMidia): Titulo {
  return {
    tipo,
    id: bruto.id,
    nome: bruto.title ?? bruto.name ?? "Sem título",
    ano: anoDe(bruto.release_date ?? bruto.first_air_date),
    poster: bruto.poster_path ?? null,
    fundo: bruto.backdrop_path ?? null,
    sinopse: bruto.overview ?? "",
    nota: bruto.vote_average ?? 0,
    votos: bruto.vote_count ?? 0,
    popularidade: bruto.popularity ?? 0,
    generoIds: bruto.genre_ids ?? [],
  };
}

/** Resultados mistos: descarta pessoas, que a busca do TMDB também devolve. */
export function mapearMisto(brutos: TmdbResumo[]): Titulo[] {
  return brutos.flatMap((b) =>
    b.media_type === "movie"
      ? [mapearTitulo(b, "filme")]
      : b.media_type === "tv"
        ? [mapearTitulo(b, "serie")]
        : [],
  );
}

export function mapearDisponibilidade(bruto?: TmdbOndeVer): Disponibilidade {
  if (!bruto) return SEM_DISPONIBILIDADE;
  const lista = (...grupos: (PlataformaBruta[] | undefined)[]) =>
    agrupar(grupos.flatMap((g) => g ?? [])).map(semIds);
  return {
    link: bruto.link ?? null,
    streaming: lista(bruto.flatrate),
    gratis: lista(bruto.free, bruto.ads).filter(
      // Plano com anúncios de um serviço pago não é gratuito.
      (p) => !lista(bruto.flatrate).some((s) => s.chave === p.chave),
    ),
    aluguel: lista(bruto.rent),
    compra: lista(bruto.buy),
  };
}

function escolherTrailer(videos: TmdbDetalhe["videos"]): string | null {
  const peso = (v: { type: string; official?: boolean; iso_639_1?: string }) =>
    (v.type === "Trailer" ? 4 : 0) + (v.iso_639_1 === "pt" ? 2 : 0) + (v.official ? 1 : 0);
  const candidatos = (videos?.results ?? [])
    .filter((v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"))
    .sort((a, b) => peso(b) - peso(a));
  return candidatos[0]?.key ?? null;
}

function classificacaoBR(bruto: TmdbDetalhe): string | null {
  const cinema = bruto.release_dates?.results
    .find((r) => r.iso_3166_1 === PAIS)
    ?.release_dates.find((d) => d.certification)?.certification;
  const tv = bruto.content_ratings?.results.find((r) => r.iso_3166_1 === PAIS)?.rating;
  return cinema || tv || null;
}

export function mapearDetalhe(bruto: TmdbDetalhe, tipo: TipoMidia): TituloDetalhado {
  const generos = bruto.genres ?? [];
  return {
    ...mapearTitulo(bruto, tipo),
    generoIds: generos.map((g) => g.id),
    nomeOriginal: bruto.original_title ?? bruto.original_name ?? "",
    chamada: bruto.tagline ?? "",
    duracao:
      (tipo === "filme"
        ? bruto.runtime
        : (bruto.episode_run_time?.[0] ?? bruto.last_episode_to_air?.runtime)) || null,
    generos: generos.map((g) => TRADUCOES[g.name] ?? g.name),
    classificacao: classificacaoBR(bruto),
    trailer: escolherTrailer(bruto.videos),
    autoria:
      tipo === "filme"
        ? (bruto.credits?.crew ?? []).filter((c) => c.job === "Director").map((c) => c.name)
        : (bruto.created_by ?? []).map((c) => c.name),
    elenco: (bruto.credits?.cast ?? []).slice(0, 12).map((c) => ({
      id: c.id,
      nome: c.name,
      papel: c.character ?? "",
      foto: c.profile_path ?? null,
    })),
    temporadas: (bruto.seasons ?? [])
      .filter((s) => s.season_number > 0 && s.episode_count > 0)
      .map((s) => ({
        numero: s.season_number,
        nome: s.name,
        episodios: s.episode_count,
        ano: anoDe(s.air_date),
      })),
    parecidos: (bruto.recommendations?.results ?? [])
      .slice(0, 14)
      .map((r) => mapearTitulo(r, tipo)),
    disponibilidade: mapearDisponibilidade(bruto["watch/providers"]?.results[PAIS]),
  };
}
