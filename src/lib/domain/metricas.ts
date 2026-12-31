/** Tudo o que o site conta. Só o total por dia é guardado, sem nada sobre quem fez. */
export const EVENTOS = [
  "visita",
  "quiz-comecou",
  "quiz-terminou",
  "quiz-onde",
  "onde-assistir",
  "abriu-links",
  "descobrir",
  "grupo-criado",
  "grupo-entrou",
  "grupo-match",
] as const;

export type Evento = (typeof EVENTOS)[number];
export type Totais = Record<Evento, number>;

export function somar(dias: readonly Record<string, string>[]): Totais {
  return Object.fromEntries(
    EVENTOS.map((e) => [e, dias.reduce((total, dia) => total + (Number(dia[e]) || 0), 0)]),
  ) as Totais;
}

/** As últimas datas, no horário de Brasília, da mais nova para a mais antiga. */
export const ultimosDias = (agora: Date, quantos: number) =>
  Array.from({ length: quantos }, (_, i) => diaDe(new Date(agora.getTime() - i * 86_400_000)));

export const diaDe = (data: Date) =>
  data.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

export const porcento = (parte: number, todo: number) =>
  todo > 0 ? `${Math.round((parte / todo) * 100)}%` : "sem dados";
