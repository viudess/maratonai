/** Só os campos do TMDB que o site usa. */
import type { PlataformaBruta } from "@/lib/domain/plataformas";

export interface TmdbResumo {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
}

export interface TmdbPagina {
  page: number;
  total_pages: number;
  results: TmdbResumo[];
}

export interface TmdbOndeVer {
  link?: string;
  flatrate?: PlataformaBruta[];
  free?: PlataformaBruta[];
  ads?: PlataformaBruta[];
  rent?: PlataformaBruta[];
  buy?: PlataformaBruta[];
}

export interface TmdbDetalhe extends Omit<TmdbResumo, "genre_ids"> {
  original_title?: string;
  original_name?: string;
  tagline?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  last_episode_to_air?: { runtime?: number | null } | null;
  genres?: { id: number; name: string }[];
  created_by?: { name: string }[];
  seasons?: {
    season_number: number;
    name: string;
    episode_count: number;
    air_date?: string | null;
  }[];
  videos?: {
    results: { key: string; site: string; type: string; official?: boolean; iso_639_1?: string }[];
  };
  credits?: {
    cast: { id: number; name: string; character?: string; profile_path?: string | null }[];
    crew: { name: string; job: string }[];
  };
  recommendations?: TmdbPagina;
  release_dates?: {
    results: { iso_3166_1: string; release_dates: { certification: string }[] }[];
  };
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
  "watch/providers"?: { results: Record<string, TmdbOndeVer | undefined> };
}
