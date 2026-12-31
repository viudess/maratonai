import { z } from "zod";
import { rotaGet } from "@/lib/api";
import { semIds } from "@/lib/domain/plataformas";
import { plataformas } from "@/lib/tmdb/catalogo";

export const GET = rotaGet(z.object({}), async () => (await plataformas()).map(semIds));
