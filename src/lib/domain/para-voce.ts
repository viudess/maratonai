import { notaPonderada } from "./sugestoes";
import { refDe, type Titulo } from "./types";

export interface Semente {
  nome: string;
  parecidos: Titulo[];
}

export interface Indicacao {
  titulo: Titulo;
  motivo: string;
}

const PESO_REPETIDO = 0.8;
const PESO_EVITADO = 1.5;

/**
 * Junta os parecidos com o que a pessoa gostou. Ser parecido com vários favoritos
 * soma pontos; ser parecido com algo de que ela não gostou tira.
 */
export function indicar(gostei: readonly Semente[], evitei: readonly Semente[]): Indicacao[] {
  const achados = new Map<string, { titulo: Titulo; por: string[] }>();
  for (const { nome, parecidos } of gostei) {
    for (const titulo of parecidos) {
      const achado = achados.get(refDe(titulo));
      if (achado) achado.por.push(nome);
      else achados.set(refDe(titulo), { titulo, por: [nome] });
    }
  }
  const ruins = evitei.flatMap((s) => s.parecidos.map(refDe));
  const pontos = ({ titulo, por }: { titulo: Titulo; por: string[] }) =>
    notaPonderada(titulo) +
    (por.length - 1) * PESO_REPETIDO -
    ruins.filter((r) => r === refDe(titulo)).length * PESO_EVITADO;
  return [...achados.values()]
    .sort((a, b) => pontos(b) - pontos(a))
    .map(({ titulo, por }) => ({
      titulo,
      motivo: `Porque você gostou de ${por.slice(0, 2).join(" e ")}`,
    }));
}
