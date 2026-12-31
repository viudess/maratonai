import "server-only";
import { z } from "zod";
import { lerRef } from "@/lib/domain/types";
import { chaveConfigurada } from "@/lib/tmdb/cliente";

/** Lista separada por vírgula, com limite de itens. */
export const lista = (max: number) =>
  z
    .string()
    .default("")
    .transform((s) => s.split(",").filter(Boolean))
    .pipe(z.array(z.string().max(80)).max(max));

export const refs = (max: number) =>
  lista(max).transform((textos, ctx) =>
    textos.map((texto) => {
      const ref = lerRef(texto);
      if (!ref) ctx.addIssue({ code: "custom", message: `Título inválido: ${texto}` });
      return ref ?? z.NEVER;
    }),
  );

/** Valida a consulta, trata as falhas e define o cache da resposta. */
export function rotaGet<S extends z.ZodType>(
  esquema: S,
  executar: (dados: z.output<S>) => Promise<unknown>,
) {
  return async (requisicao: Request) => {
    const consulta = esquema.safeParse(Object.fromEntries(new URL(requisicao.url).searchParams));
    if (!consulta.success) {
      return Response.json({ erro: "Consulta inválida" }, { status: 400 });
    }
    if (!chaveConfigurada()) {
      return Response.json({ erro: "Chave do TMDB não configurada" }, { status: 503 });
    }
    try {
      return Response.json(await executar(consulta.data), {
        headers: { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" },
      });
    } catch (erro) {
      console.error(erro);
      return Response.json({ erro: "Não foi possível consultar o catálogo" }, { status: 502 });
    }
  };
}
