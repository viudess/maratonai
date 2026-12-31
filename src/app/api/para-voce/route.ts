import { z } from "zod";
import { lista, refs, rotaGet } from "@/lib/api";
import { indicar, type Indicacao, type Semente } from "@/lib/domain/para-voce";
import { incluidas } from "@/lib/domain/plataformas";
import type { RefTitulo } from "@/lib/domain/types";
import { detalhes, ondeVer } from "@/lib/tmdb/catalogo";

const CANDIDATOS = 30;

const sementes = async (itens: RefTitulo[]): Promise<Semente[]> =>
  (await Promise.all(itens.map(({ tipo, id }) => detalhes(tipo, id)))).filter((t) => t !== null);

/** Indicações a partir das notas que a pessoa deu, só com o que dá para assistir. */
export const GET = rotaGet(
  z.object({ gostei: refs(10), evitei: refs(5), plataformas: lista(40) }),
  async ({ gostei, evitei, plataformas }) => {
    const indicacoes = indicar(...(await Promise.all([sementes(gostei), sementes(evitei)])));
    const comOnde = await Promise.all(
      indicacoes.slice(0, CANDIDATOS).map(async (indicacao) => {
        const d = await ondeVer(indicacao.titulo.tipo, indicacao.titulo.id);
        return { indicacao, onde: d ? incluidas(d) : [] };
      }),
    );
    const disponiveis = comOnde.filter((c) => c.onde.length > 0);
    const minha = (c: (typeof disponiveis)[number]) =>
      c.onde.some((p) => plataformas.includes(p.chave));
    return [
      ...disponiveis.filter(minha),
      ...disponiveis.filter((c) => !minha(c)),
    ].map((c): Indicacao => c.indicacao);
  },
);
