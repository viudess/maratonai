import "server-only";

const BASE = process.env.TMDB_BASE_URL ?? "https://api.themoviedb.org/3";

export type Parametros = Record<string, string | number | undefined>;

export const chaveConfigurada = () =>
  Boolean(process.env.TMDB_API_TOKEN || process.env.TMDB_API_KEY);

/** Busca no TMDB. Devolve null para 404 e lança erro para o resto. */
export async function tmdb<T>(caminho: string, parametros: Parametros = {}): Promise<T | null> {
  const url = new URL(BASE + caminho);
  url.searchParams.set("language", "pt-BR");
  for (const [nome, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== "") url.searchParams.set(nome, String(valor));
  }

  const cabecalhos: HeadersInit = { accept: "application/json" };
  if (process.env.TMDB_API_TOKEN) {
    cabecalhos.authorization = `Bearer ${process.env.TMDB_API_TOKEN}`;
  } else if (process.env.TMDB_API_KEY) {
    url.searchParams.set("api_key", process.env.TMDB_API_KEY);
  }

  const resposta = await fetch(url, { headers: cabecalhos, signal: AbortSignal.timeout(8000) });
  if (resposta.status === 404) return null;
  // A URL fica fora da mensagem porque pode conter a chave.
  if (!resposta.ok) throw new Error(`TMDB respondeu ${resposta.status} em ${caminho}`);
  return resposta.json() as Promise<T>;
}
