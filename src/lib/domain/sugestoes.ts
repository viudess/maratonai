import { idsDoGenero, type SlugGenero } from "./generos";
import { incluidas } from "./plataformas";
import type { TipoMidia, Titulo, TituloDetalhado } from "./types";

export const HUMORES = {
  rir: { nome: "Quero rir", motivo: "Comédia para rir", generos: ["comedia"] },
  emocionar: {
    nome: "Quero me emocionar",
    motivo: "História para se emocionar",
    generos: ["drama", "romance"],
  },
  tensao: {
    nome: "Quero ficar tenso",
    motivo: "Tensão do começo ao fim",
    generos: ["suspense", "terror", "crime", "misterio"],
  },
  escapar: {
    nome: "Quero fugir da realidade",
    motivo: "Aventura em outro mundo",
    generos: ["fantasia", "ficcao-cientifica", "aventura"],
  },
  pensar: {
    nome: "Quero aprender algo",
    motivo: "Documentário para aprender algo novo",
    generos: ["documentario"],
  },
} as const satisfies Record<
  string,
  { nome: string; motivo: string; generos: readonly SlugGenero[] }
>;

export const TEMPOS = {
  curto: { nome: "Pouco tempo", detalhe: "filme até 1h35, episódio até 30 min", filme: 95, serie: 30 },
  medio: { nome: "Uma noite normal", detalhe: "filme até 2h05, episódio até 50 min", filme: 125, serie: 50 },
  livre: { nome: "Sem pressa", detalhe: "qualquer duração", filme: null, serie: null },
} as const;

export const COMPANHIAS = {
  sozinho: { nome: "Só eu", generos: [] },
  casal: { nome: "A dois", generos: ["romance", "comedia"] },
  amigos: { nome: "Com amigos", generos: ["comedia", "acao", "terror"] },
  criancas: { nome: "Com crianças", generos: ["familia", "animacao"] },
} as const satisfies Record<string, { nome: string; generos: readonly SlugGenero[] }>;

export type Humor = keyof typeof HUMORES;
export type Tempo = keyof typeof TEMPOS;
export type Companhia = keyof typeof COMPANHIAS;

export interface Respostas {
  humor: Humor;
  tempo: Tempo;
  companhia: Companhia;
  tipo: TipoMidia | "tanto-faz";
}

export interface Sugestao {
  titulo: TituloDetalhado;
  motivos: string[];
}

const uniao = (slugs: readonly SlugGenero[], tipo: TipoMidia) => [
  ...new Set(slugs.flatMap((slug) => idsDoGenero(slug, tipo))),
];

/** Critérios de busca no catálogo para um tipo de mídia, ou null se não se aplica. */
export function criterios(r: Respostas, tipo: TipoMidia) {
  const doHumor = uniao(HUMORES[r.humor].generos, tipo);
  if (doHumor.length === 0) return null;
  const comCriancas = r.companhia === "criancas";
  return {
    // Com crianças, o gênero infantil define a busca e o humor só conta na pontuação.
    generos: comCriancas ? uniao(COMPANHIAS.criancas.generos, tipo) : doHumor,
    duracaoMax: TEMPOS[r.tempo][tipo],
    classificacaoMax: comCriancas ? "10" : undefined,
  };
}

const VOTOS_DE_CONFIANCA = 500;
const NOTA_MEDIA = 6.5;

/** Média bayesiana: poucas avaliações puxam a nota para a média geral. */
export const notaPonderada = ({ nota, votos }: Pick<Titulo, "nota" | "votos">) =>
  (nota * votos + NOTA_MEDIA * VOTOS_DE_CONFIANCA) / (votos + VOTOS_DE_CONFIANCA);

export function pontuar(titulo: Titulo, r: Respostas): number {
  const conta = (ids: readonly number[]) => titulo.generoIds.filter((id) => ids.includes(id)).length;
  const humor = Math.min(conta(uniao(HUMORES[r.humor].generos, titulo.tipo)), 2);
  const companhia = Math.min(conta(uniao(COMPANHIAS[r.companhia].generos, titulo.tipo)), 1);
  // Animes têm notas muito altas no TMDB e tomariam quase todas as sugestões de drama e suspense.
  const desviaDoPedido =
    ["emocionar", "tensao"].includes(r.humor) &&
    r.companhia !== "criancas" &&
    conta(idsDoGenero("animacao", titulo.tipo)) > 0;
  return notaPonderada(titulo) + humor * 0.8 + companhia * 0.6 - (desviaDoPedido ? 1 : 0);
}

const LIVRES_PARA_CRIANCAS = new Set(["L", "AL", "10", "A10"]);

/** Checagem final, com os dados completos. Sem classificação conhecida, não vai para criança. */
export function serve(titulo: TituloDetalhado, r: Respostas, minhas: readonly string[]): boolean {
  const limite = TEMPOS[r.tempo][titulo.tipo];
  if (limite !== null && (titulo.duracao === null || titulo.duracao > limite)) return false;
  if (r.companhia === "criancas" && !LIVRES_PARA_CRIANCAS.has(titulo.classificacao ?? "")) {
    return false;
  }
  const onde = incluidas(titulo.disponibilidade);
  if (minhas.length === 0) return onde.length > 0;
  return onde.some((p) => minhas.includes(p.chave));
}

export function motivos(
  titulo: TituloDetalhado,
  r: Respostas,
  minhas: readonly string[],
): string[] {
  const lista: string[] = [];
  const humor = HUMORES[r.humor];
  if (uniao(humor.generos, titulo.tipo).some((id) => titulo.generoIds.includes(id))) {
    lista.push(humor.motivo);
  }
  const onde = incluidas(titulo.disponibilidade);
  const minha = onde.find((p) => minhas.includes(p.chave));
  if (minha) lista.push(`Você já assina: ${minha.nome}`);
  else if (onde[0]) lista.push(`Disponível em: ${onde[0].nome}`);
  if (r.tempo !== "livre" && titulo.duracao !== null) {
    lista.push(
      titulo.tipo === "filme"
        ? `Cabe no seu tempo: ${titulo.duracao} min`
        : `Episódios de ${titulo.duracao} min`,
    );
  }
  if (r.companhia === "criancas") {
    lista.push(
      titulo.classificacao?.endsWith("L") ? "Classificação livre" : "Classificação 10 anos",
    );
  }
  if (titulo.nota >= 7.5 && titulo.votos >= VOTOS_DE_CONFIANCA) {
    lista.push(`Muito bem avaliado: nota ${titulo.nota.toFixed(1).replace(".", ",")}`);
  }
  return lista;
}
