import { z } from "zod";
import { genero, lerCorpo, responder, tipoOuTudo } from "@/lib/api";
import { apelido } from "@/lib/apelido";
import { criarGrupo } from "@/lib/grupos";

const PEDIDO = z.object({
  nome: apelido,
  tipo: tipoOuTudo,
  genero,
  plataformas: z.array(z.string().max(80)).max(40),
});

export const POST = (requisicao: Request) =>
  responder(async () => {
    const { nome, ...filtro } = await lerCorpo(requisicao, PEDIDO);
    const ip = requisicao.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
    return criarGrupo(nome, filtro, ip);
  });
