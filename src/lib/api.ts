import "server-only";
import { z } from "zod";
import { GENEROS, type SlugGenero } from "@/lib/domain/generos";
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

export const tipoOuTudo = z.enum(["tudo", "filme", "serie"]).default("tudo");
export const genero = z.enum(GENEROS.map((g) => g.slug) as [SlugGenero, ...SlugGenero[]]).optional();

/** Falha com uma explicação que pode ser mostrada para a pessoa. */
export class Recusa extends Error {
  constructor(
    readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

const SEM_CACHE = { "cache-control": "no-store" };

/** Respostas que mudam a cada pedido, como as do grupo. */
export async function responder(executar: () => Promise<unknown>) {
  try {
    return Response.json((await executar()) ?? null, { headers: SEM_CACHE });
  } catch (erro) {
    if (erro instanceof Recusa) {
      return Response.json({ erro: erro.message }, { status: erro.status, headers: SEM_CACHE });
    }
    console.error(erro);
    return Response.json({ erro: "Algo falhou aqui. Tente de novo." }, { status: 502, headers: SEM_CACHE });
  }
}

/** Exigir JSON impede que um formulário de outro site envie dados em nome da pessoa. */
export async function lerCorpo<S extends z.ZodType>(
  requisicao: Request,
  esquema: S,
): Promise<z.output<S>> {
  if (!requisicao.headers.get("content-type")?.startsWith("application/json")) {
    throw new Recusa(415, "Envie os dados em JSON");
  }
  const corpo = esquema.safeParse(await requisicao.json().catch(() => null));
  if (!corpo.success) throw new Recusa(400, "Dados inválidos");
  return corpo.data;
}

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
