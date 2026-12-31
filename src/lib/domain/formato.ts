export function duracao(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

export const nota = (valor: number) => valor.toFixed(1).replace(".", ",");

export const reais = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
