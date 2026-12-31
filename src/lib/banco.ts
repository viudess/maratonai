import "server-only";

// Os nomes que a integração do Upstash cria na Vercel, e os do próprio Upstash.
const url = () => process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const chave = () => process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export const bancoConfigurado = () => Boolean(url() && chave());

type Comando = (string | number)[];

/** Envia comandos ao Redis em um pedido só e devolve os resultados na mesma ordem. */
export async function redis(...comandos: Comando[]): Promise<unknown[]> {
  const resposta = await fetch(`${url()}/pipeline`, {
    method: "POST",
    headers: { authorization: `Bearer ${chave()}`, "content-type": "application/json" },
    body: JSON.stringify(comandos),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!resposta.ok) throw new Error(`O banco respondeu ${resposta.status}`);
  const itens = (await resposta.json()) as { result?: unknown; error?: string }[];
  return itens.map((i) => {
    if (i.error) throw new Error(`O banco recusou um comando: ${i.error}`);
    return i.result;
  });
}

/** HGETALL chega como uma lista de campo, valor, campo, valor. */
export function comoCampos(resultado: unknown): Record<string, string> {
  const lista = Array.isArray(resultado) ? resultado.map(String) : [];
  return Object.fromEntries(
    Array.from({ length: lista.length / 2 }, (_, i) => [lista[i * 2], lista[i * 2 + 1]]),
  );
}
