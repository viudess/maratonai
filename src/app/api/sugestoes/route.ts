import { z } from "zod";
import { lista, rotaGet } from "@/lib/api";
import { COMPANHIAS, HUMORES, TEMPOS } from "@/lib/domain/sugestoes";
import type { Companhia, Humor, Tempo } from "@/lib/domain/sugestoes";
import { sugerir } from "@/lib/sugerir";

const chaves = <T extends string>(objeto: Record<T, unknown>) => Object.keys(objeto) as [T, ...T[]];

export const GET = rotaGet(
  z.object({
    humor: z.enum(chaves<Humor>(HUMORES)),
    tempo: z.enum(chaves<Tempo>(TEMPOS)),
    companhia: z.enum(chaves<Companhia>(COMPANHIAS)),
    tipo: z.enum(["filme", "serie", "tanto-faz"]),
    plataformas: lista(40),
    pular: lista(200),
  }),
  ({ plataformas, pular, ...respostas }) => sugerir(respostas, plataformas, new Set(pular)),
);
