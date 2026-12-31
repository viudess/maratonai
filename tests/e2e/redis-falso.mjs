/** Imita a API REST do Upstash com os poucos comandos que o site usa. */
import { createServer } from "node:http";

const banco = new Map();
const hash = (chave) => banco.get(chave) ?? banco.set(chave, new Map()).get(chave);

const COMANDOS = {
  HSET(chave, ...pares) {
    for (let i = 0; i < pares.length; i += 2) hash(chave).set(String(pares[i]), String(pares[i + 1]));
    return pares.length / 2;
  },
  HDEL: (chave, campo) => Number(hash(chave).delete(campo)),
  HMGET: (chave, ...campos) => campos.map((c) => banco.get(chave)?.get(c) ?? null),
  HGETALL: (chave) => [...(banco.get(chave) ?? [])].flat(),
  HINCRBY(chave, campo, n) {
    hash(chave).set(campo, String(Number(hash(chave).get(campo) ?? 0) + n));
    return Number(hash(chave).get(campo));
  },
  // Cada teste cria seus grupos, então o limite por hora não entra em jogo aqui.
  INCR: () => 1,
  EXPIRE: () => 1,
};

createServer(async (req, res) => {
  const json = (status, corpo) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(corpo));
  };
  if (req.url === "/saude") return json(200, {});
  if (req.url !== "/pipeline" || req.headers.authorization !== "Bearer senha-de-teste") {
    return json(401, {});
  }
  let texto = "";
  for await (const parte of req) texto += parte;
  return json(
    200,
    JSON.parse(texto).map(([nome, ...resto]) =>
      COMANDOS[nome] ? { result: COMANDOS[nome](...resto) } : { error: `ERR ${nome}` },
    ),
  );
}).listen(Number(process.env.PORT ?? 3102));
