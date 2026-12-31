import { z } from "zod";
import { genero, lista, rotaGet, tipoOuTudo } from "@/lib/api";
import { montarCartas, titulosParaCartas, ULTIMA_PAGINA } from "@/lib/cartas";

export const GET = rotaGet(
  z.object({
    tipo: tipoOuTudo,
    genero,
    plataformas: lista(40),
    pagina: z.coerce.number().int().min(1).max(ULTIMA_PAGINA).default(1),
  }),
  async ({ pagina, ...filtro }) => {
    const { titulos, fim } = await titulosParaCartas(filtro, pagina);
    return { cartas: await montarCartas(titulos), fim };
  },
);
