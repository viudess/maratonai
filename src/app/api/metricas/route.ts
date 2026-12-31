import { z } from "zod";
import { lerCorpo, responder } from "@/lib/api";
import { bancoConfigurado, redis } from "@/lib/banco";
import { diaDe, EVENTOS } from "@/lib/domain/metricas";

const UM_ANO = 400 * 24 * 60 * 60;

export const POST = (requisicao: Request) =>
  responder(async () => {
    const { evento } = await lerCorpo(requisicao, z.object({ evento: z.enum(EVENTOS) }));
    if (!bancoConfigurado()) return;
    const chave = `metricas:${diaDe(new Date())}`;
    await redis(["HINCRBY", chave, evento, 1], ["EXPIRE", chave, UM_ANO]);
  });
