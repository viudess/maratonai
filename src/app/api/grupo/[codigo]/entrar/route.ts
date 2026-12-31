import { z } from "zod";
import { lerCorpo, responder } from "@/lib/api";
import { apelido } from "@/lib/apelido";
import { entrar } from "@/lib/grupos";

export const POST = (requisicao: Request, { params }: RouteContext<"/api/grupo/[codigo]/entrar">) =>
  responder(async () => {
    const { nome } = await lerCorpo(requisicao, z.object({ nome: apelido }));
    return entrar((await params).codigo, nome);
  });
