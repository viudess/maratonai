import { z } from "zod";
import { lista, rotaGet } from "@/lib/api";
import { intercalar } from "@/lib/domain/intercalar";
import { descobrir } from "@/lib/tmdb/catalogo";

/** O que está em alta nas plataformas da pessoa. */
export const GET = rotaGet(z.object({ plataformas: lista(40) }), async ({ plataformas }) => {
  if (plataformas.length === 0) return [];
  const [filmes, series] = await Promise.all([
    descobrir("filme", { plataformas }),
    descobrir("serie", { plataformas }),
  ]);
  return intercalar(filmes.itens, series.itens).slice(0, 20);
});
