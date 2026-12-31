import "server-only";
import { cacheLife } from "next/cache";
import sharp from "sharp";
import { urlImagem } from "@/components/Imagem";
import { corDaPasta, corPredominante, type CorPasta } from "@/lib/domain/cor";

/** A imagem de um título não muda de endereço, então a cor vale por muito tempo. */
export async function corDaImagem(caminho: string): Promise<CorPasta> {
  "use cache: remote";
  cacheLife("max");
  const resposta = await fetch(urlImagem(caminho, 300), { signal: AbortSignal.timeout(4000) });
  if (!resposta.ok) throw new Error(`Imagem respondeu ${resposta.status}`);
  const pixels = await sharp(await resposta.arrayBuffer())
    .resize(64, 36, { fit: "fill" })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer();
  return corDaPasta(corPredominante(pixels));
}
