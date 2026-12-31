import { z } from "zod";
import { lerCorpo, responder } from "@/lib/api";
import { votar } from "@/lib/grupos";

const VOTO = z.object({
  pessoa: z.uuid(),
  titulo: z.string().max(20),
  voto: z.enum(["sim", "nao", "super"]).nullable(),
});

export const POST = (requisicao: Request, { params }: RouteContext<"/api/grupo/[codigo]/voto">) =>
  responder(async () => {
    const { pessoa, titulo, voto } = await lerCorpo(requisicao, VOTO);
    return votar((await params).codigo, pessoa, titulo, voto);
  });
