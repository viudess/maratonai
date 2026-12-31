import { z } from "zod";
import { refs, rotaGet } from "@/lib/api";
import { detalhes } from "@/lib/tmdb/catalogo";

export const GET = rotaGet(z.object({ itens: refs(4) }), async ({ itens }) =>
  (await Promise.all(itens.map(({ tipo, id }) => detalhes(tipo, id)))).filter((t) => t !== null),
);
