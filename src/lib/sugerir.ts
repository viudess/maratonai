import "server-only";
import {
  criterios,
  motivos,
  pontuar,
  serve,
  type Respostas,
  type Sugestao,
} from "@/lib/domain/sugestoes";
import { refDe, type TipoMidia } from "@/lib/domain/types";
import { descobrir, detalhes } from "@/lib/tmdb/catalogo";

const QUANTAS = 3;
const POR_LOTE = 6;
const MAX_LOTES = 4;

/**
 * Busca candidatos, ordena pela pontuação e só então confere os detalhes,
 * em lotes, até ter três sugestões que passem em todos os critérios.
 */
export async function sugerir(
  respostas: Respostas,
  plataformas: readonly string[],
  pular: ReadonlySet<string>,
): Promise<Sugestao[]> {
  const tipos: TipoMidia[] =
    respostas.tipo === "tanto-faz" ? ["filme", "serie"] : [respostas.tipo];

  const paginas = await Promise.all(
    tipos.flatMap((tipo) => {
      const c = criterios(respostas, tipo);
      if (!c) return [];
      return [1, 2, 3].map((pagina) =>
        descobrir(tipo, { ...c, plataformas, soIncluidos: true, votosMin: 100, pagina }),
      );
    }),
  );

  const candidatos = [
    ...new Map(paginas.flatMap((p) => p.itens).map((t) => [refDe(t), t])).values(),
  ]
    .filter((t) => !pular.has(refDe(t)))
    .sort((a, b) => pontuar(b, respostas) - pontuar(a, respostas));

  const aprovadas: Sugestao[] = [];
  for (let lote = 0; lote < MAX_LOTES && aprovadas.length < QUANTAS; lote++) {
    const completos = await Promise.all(
      candidatos
        .slice(lote * POR_LOTE, (lote + 1) * POR_LOTE)
        .map((t) => detalhes(t.tipo, t.id)),
    );
    for (const titulo of completos) {
      if (titulo && serve(titulo, respostas, plataformas)) {
        aprovadas.push({ titulo, motivos: motivos(titulo, respostas, plataformas) });
      }
    }
  }
  return aprovadas.slice(0, QUANTAS);
}
