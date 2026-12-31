import type { Voto } from "@/lib/store/estado";
import { lerRef } from "./types";

export const TITULOS_POR_GRUPO = 30;
export const MAX_PESSOAS = 8;
export const DIAS_DO_GRUPO = 7;
export const MAX_NOME = 20;
/** Sem letras e números que se confundem, como O e 0. */
export const CODIGO = /^[a-hj-km-np-z2-9]{10}$/;

export interface Participante {
  nome: string;
  votos: number;
  eu: boolean;
}

export interface Preferido {
  titulo: string;
  /** Quantas pessoas gostaram. */
  gostaram: number;
  /** Quantas deram o voto mais forte. */
  supers: number;
}

export interface Grupo {
  titulos: string[];
  pessoas: Participante[];
  /** Votos de quem pediu. Os dos outros só aparecem somados. */
  meus: Record<string, Voto>;
  /** Títulos de que todos os que já votaram gostaram. */
  matches: Preferido[];
  /** Sem unanimidade, mas com mais de uma pessoa a favor. */
  quase: Preferido[];
}

export const campoPessoa = (pessoa: string) => `p:${pessoa}`;
export const campoVoto = (pessoa: string, titulo: string) => `v:${pessoa}:${titulo}`;

/** Monta o grupo a partir dos campos guardados no banco. */
export function montarGrupo(campos: Record<string, string>, eu: string | null): Grupo {
  const titulos = (campos.titulos ?? "").split(",").filter(lerRef);
  const pessoas = Object.keys(campos)
    .filter((c) => c.startsWith("p:"))
    .map((c) => {
      const id = c.slice(2);
      const votos = new Map(
        titulos.flatMap((t): [string, Voto][] => {
          const voto = campos[campoVoto(id, t)];
          return voto === "sim" || voto === "nao" || voto === "super" ? [[t, voto]] : [];
        }),
      );
      return { id, nome: campos[c], votos };
    });
  // Quem abriu o convite e ainda não votou não impede o match dos outros.
  const ativas = pessoas.filter((p) => p.votos.size > 0);
  const preferidos = titulos
    .map((titulo): Preferido => {
      const votos = ativas.map((p) => p.votos.get(titulo));
      const supers = votos.filter((v) => v === "super").length;
      return { titulo, supers, gostaram: supers + votos.filter((v) => v === "sim").length };
    })
    .filter((p) => p.gostaram >= 2)
    .sort((a, b) => b.gostaram - a.gostaram || b.supers - a.supers);

  return {
    titulos,
    pessoas: pessoas.map((p) => ({ nome: p.nome, votos: p.votos.size, eu: p.id === eu })),
    meus: Object.fromEntries(pessoas.find((p) => p.id === eu)?.votos ?? []),
    matches: preferidos.filter((p) => p.gostaram === ativas.length),
    quase: preferidos.filter((p) => p.gostaram < ativas.length),
  };
}

/** "Ana, Beto e você" */
export function juntarNomes(pessoas: readonly Participante[]): string {
  const nomes = [...pessoas.filter((p) => !p.eu).map((p) => p.nome), ...(pessoas.some((p) => p.eu) ? ["você"] : [])];
  return nomes.length < 2 ? (nomes[0] ?? "") : `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}`;
}
