import { z } from "zod";
import { MAX_NOME } from "@/lib/domain/grupo";

export const apelido = z
  .string()
  .transform((s) => s.replace(/\s+/g, " ").trim())
  .pipe(z.string().min(1).max(MAX_NOME));
