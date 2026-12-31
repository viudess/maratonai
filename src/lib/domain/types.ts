import type { CorPasta } from "./cor";

export type TipoMidia = "filme" | "serie";

/** Título resumido, o suficiente para um cartão. */
export interface Titulo {
  tipo: TipoMidia;
  id: number;
  nome: string;
  ano: number | null;
  poster: string | null;
  fundo: string | null;
  sinopse: string;
  nota: number;
  votos: number;
  popularidade: number;
  generoIds: number[];
}

export interface Plataforma {
  /** Identificador estável, derivado do nome. Agrupa variações do mesmo serviço. */
  chave: string;
  nome: string;
  logo: string | null;
}

/** Plataforma com os ids que o TMDB usa para cada variação dela. */
export interface PlataformaCatalogo extends Plataforma {
  ids: number[];
}

export interface Disponibilidade {
  link: string | null;
  streaming: Plataforma[];
  gratis: Plataforma[];
  aluguel: Plataforma[];
  compra: Plataforma[];
}

export interface Pessoa {
  id: number;
  nome: string;
  papel: string;
  foto: string | null;
}

export interface Temporada {
  numero: number;
  nome: string;
  episodios: number;
  ano: number | null;
}

export interface TituloDetalhado extends Titulo {
  nomeOriginal: string;
  chamada: string;
  duracao: number | null;
  generos: string[];
  classificacao: string | null;
  trailer: string | null;
  autoria: string[];
  elenco: Pessoa[];
  temporadas: Temporada[];
  parecidos: Titulo[];
  disponibilidade: Disponibilidade;
}

/** O que aparece em cada carta de Descobrir e do grupo. */
export interface Carta
  extends Pick<Titulo, "tipo" | "id" | "nome" | "ano" | "poster" | "fundo" | "sinopse" | "nota"> {
  duracao: number | null;
  generos: string[];
  onde: Plataforma[];
  cor: CorPasta | null;
}

export interface Pagina<T> {
  itens: T[];
  pagina: number;
  totalPaginas: number;
}

export const SEM_DISPONIBILIDADE: Disponibilidade = {
  link: null,
  streaming: [],
  gratis: [],
  aluguel: [],
  compra: [],
};

export type RefTitulo = Pick<Titulo, "tipo" | "id">;

export const refDe = ({ tipo, id }: RefTitulo) => `${tipo}-${id}`;

export function lerRef(texto: string): RefTitulo | null {
  const partes = /^(filme|serie)-([1-9]\d{0,9})$/.exec(texto);
  return partes ? { tipo: partes[1] as TipoMidia, id: Number(partes[2]) } : null;
}

export const caminhoDe = ({ tipo, id }: RefTitulo) => `/${tipo}/${id}`;
