import "server-only";
import { corDaImagem } from "@/lib/cor-da-imagem";
import { idsDoGenero, type SlugGenero } from "@/lib/domain/generos";
import { intercalar } from "@/lib/domain/intercalar";
import { incluidas } from "@/lib/domain/plataformas";
import type { Carta, RefTitulo, TipoMidia, Titulo } from "@/lib/domain/types";
import { descobrir, detalhes } from "@/lib/tmdb/catalogo";

const POR_VEZ = 10;

/** Completa os títulos com o que a carta mostra. Quem sumiu do catálogo fica de fora. */
export async function montarCartas(refs: readonly RefTitulo[]): Promise<Carta[]> {
  const cartas: Carta[] = [];
  // Em lotes, para não estourar o limite de requisições do TMDB.
  for (let i = 0; i < refs.length; i += POR_VEZ) {
    const lote = await Promise.all(refs.slice(i, i + POR_VEZ).map(montar));
    cartas.push(...lote.flat());
  }
  return cartas;
}

async function montar({ tipo, id }: RefTitulo): Promise<Carta[]> {
  const t = await detalhes(tipo, id);
  if (!t) return [];
  const imagem = t.fundo ?? t.poster;
  const cor = imagem ? await corDaImagem(imagem).catch(() => null) : null;
  const { nome, ano, poster, fundo, sinopse, nota, duracao, generos } = t;
  const onde = incluidas(t.disponibilidade);
  return [{ tipo, id, nome, ano, poster, fundo, sinopse, nota, duracao, generos, onde, cor }];
}

export interface FiltroCartas {
  tipo: TipoMidia | "tudo";
  genero?: SlugGenero;
  plataformas: readonly string[];
}

export const ULTIMA_PAGINA = 25;

/** Títulos conhecidos, bem avaliados, com sinopse e em algum streaming do Brasil. */
export async function titulosParaCartas(filtro: FiltroCartas, pagina: number) {
  const tipos = (filtro.tipo === "tudo" ? (["filme", "serie"] as const) : [filtro.tipo]).filter(
    // Alguns gêneros só existem para filmes, ou só para séries.
    (tipo) => !filtro.genero || idsDoGenero(filtro.genero, tipo).length > 0,
  );
  const paginas = await Promise.all(
    tipos.map((tipo) =>
      descobrir(tipo, {
        generos: filtro.genero && idsDoGenero(filtro.genero, tipo),
        plataformas: filtro.plataformas,
        soIncluidos: true,
        notaMin: 6.5,
        votosMin: 200,
        // Com os dois tipos juntos, cada página nossa usa meia página de cada um.
        pagina: tipos.length === 2 ? Math.ceil(pagina / 2) : pagina,
      }),
    ),
  );
  const parte = (itens: Titulo[]) =>
    tipos.length === 2 ? itens.slice(pagina % 2 ? 0 : 10, pagina % 2 ? 10 : 20) : itens;
  const total = Math.max(0, ...paginas.map((p) => p.totalPaginas)) * (tipos.length === 2 ? 2 : 1);
  return {
    titulos: intercalar(parte(paginas[0]?.itens ?? []), parte(paginas[1]?.itens ?? [])).filter(
      (t) => t.sinopse && (t.fundo || t.poster),
    ),
    fim: pagina >= Math.min(total, ULTIMA_PAGINA),
  };
}
