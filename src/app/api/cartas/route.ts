import { z } from "zod";
import { refs, rotaGet } from "@/lib/api";
import { montarCartas } from "@/lib/cartas";
import { TITULOS_POR_GRUPO } from "@/lib/domain/grupo";

export const GET = rotaGet(z.object({ itens: refs(TITULOS_POR_GRUPO) }), ({ itens }) =>
  montarCartas(itens),
);
