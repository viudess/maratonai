import type { Plataforma, RefTitulo } from "./types";
import { refDe } from "./types";

/** Quantos títulos entram na conta de uma vez. */
export const MAX_ITENS_COBERTURA = 60;

export interface ItemCobertura extends RefTitulo {
  /** Plataformas em que o título está incluído na assinatura. */
  assinatura: Plataforma[];
  /** Serviços gratuitos: não contam a favor de nenhuma assinatura. */
  gratis: Plataforma[];
}

export interface LinhaCobertura {
  plataforma: Plataforma;
  jaAssina: boolean;
  /** Títulos da lista que a plataforma tem. */
  titulos: string[];
  /** Destes, os que a pessoa ainda não consegue ver com o que já tem. */
  novos: string[];
  custoPorTitulo: number | null;
}

export interface ResumoCobertura {
  total: number;
  jaCobertos: string[];
  semAssinatura: string[];
  linhas: LinhaCobertura[];
  melhorEscolha: LinhaCobertura | null;
  melhorDupla: { plataformas: [Plataforma, Plataforma]; novos: string[] } | null;
}

/**
 * Compara assinaturas pelo que cada uma acrescenta à lista da pessoa,
 * e não pelo tamanho do catálogo.
 */
export function calcularCobertura(
  itens: ItemCobertura[],
  assinadas: readonly string[],
  precos: Readonly<Record<string, number>> = {},
): ResumoCobertura {
  const minhas = new Set(assinadas);
  const jaCobertos = new Set<string>();
  const semAssinatura: string[] = [];
  const porPlataforma = new Map<string, { plataforma: Plataforma; titulos: string[] }>();

  for (const item of itens) {
    const ref = refDe(item);
    if (item.gratis.length > 0 || item.assinatura.some((p) => minhas.has(p.chave))) {
      jaCobertos.add(ref);
    } else if (item.assinatura.length === 0) {
      semAssinatura.push(ref);
    }
    for (const plataforma of item.assinatura) {
      const linha = porPlataforma.get(plataforma.chave) ?? { plataforma, titulos: [] };
      if (!linha.titulos.includes(ref)) linha.titulos.push(ref);
      porPlataforma.set(plataforma.chave, linha);
    }
  }

  const linhas = [...porPlataforma.values()]
    .map(({ plataforma, titulos }): LinhaCobertura => {
      const jaAssina = minhas.has(plataforma.chave);
      const novos = titulos.filter((ref) => !jaCobertos.has(ref));
      const preco = precos[plataforma.chave];
      // Para quem já assina, o custo se divide por tudo que está na lista;
      // para quem não assina, só pelo que a assinatura acrescentaria.
      const base = jaAssina ? titulos.length : novos.length;
      return {
        plataforma,
        jaAssina,
        titulos,
        novos,
        custoPorTitulo: preco > 0 && base > 0 ? preco / base : null,
      };
    })
    .sort(
      (a, b) =>
        b.novos.length - a.novos.length ||
        (a.custoPorTitulo ?? Infinity) - (b.custoPorTitulo ?? Infinity) ||
        b.titulos.length - a.titulos.length ||
        a.plataforma.nome.localeCompare(b.plataforma.nome, "pt-BR"),
    );

  const candidatas = linhas.filter((l) => l.novos.length > 0);
  const melhorEscolha = candidatas[0] ?? null;

  return {
    total: itens.length,
    jaCobertos: [...jaCobertos],
    semAssinatura,
    linhas,
    melhorEscolha,
    melhorDupla: acharMelhorDupla(candidatas),
  };
}

function acharMelhorDupla(candidatas: LinhaCobertura[]): ResumoCobertura["melhorDupla"] {
  let melhor: ResumoCobertura["melhorDupla"] = null;
  // Só interessa a dupla que cobre mais do que a melhor assinatura sozinha.
  let recorde = candidatas[0]?.novos.length ?? 0;
  for (let i = 0; i < candidatas.length; i++) {
    for (let j = i + 1; j < candidatas.length; j++) {
      const novos = [...new Set([...candidatas[i].novos, ...candidatas[j].novos])];
      if (novos.length > recorde) {
        recorde = novos.length;
        melhor = {
          plataformas: [candidatas[i].plataforma, candidatas[j].plataforma],
          novos,
        };
      }
    }
  }
  return melhor;
}
