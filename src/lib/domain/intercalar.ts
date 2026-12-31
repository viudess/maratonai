/** Alterna itens de duas listas, para nenhuma dominar o começo do resultado. */
export function intercalar<T>(a: readonly T[], b: readonly T[]): T[] {
  return Array.from({ length: Math.max(a.length, b.length) }).flatMap((_, i) => [
    ...a.slice(i, i + 1),
    ...b.slice(i, i + 1),
  ]);
}
