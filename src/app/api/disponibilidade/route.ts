import { z } from "zod";
import { refs, rotaGet } from "@/lib/api";
import { MAX_ITENS_COBERTURA, type ItemCobertura } from "@/lib/domain/cobertura";
import { ondeVer } from "@/lib/tmdb/catalogo";

const POR_VEZ = 10;

export const GET = rotaGet(z.object({ itens: refs(MAX_ITENS_COBERTURA) }), async ({ itens }) => {
  const resultado: ItemCobertura[] = [];
  // Em lotes, para não estourar o limite de requisições do TMDB.
  for (let i = 0; i < itens.length; i += POR_VEZ) {
    const lote = await Promise.all(
      itens.slice(i, i + POR_VEZ).map(async ({ tipo, id }) => {
        const d = await ondeVer(tipo, id);
        return d ? [{ tipo, id, assinatura: d.streaming, gratis: d.gratis }] : [];
      }),
    );
    resultado.push(...lote.flat());
  }
  return resultado;
});
