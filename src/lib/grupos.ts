import "server-only";
import { createHash, randomInt, randomUUID } from "node:crypto";
import { Recusa } from "@/lib/api";
import { bancoConfigurado, comoCampos, redis } from "@/lib/banco";
import { titulosParaCartas, type FiltroCartas } from "@/lib/cartas";
import {
  campoPessoa,
  campoVoto,
  CODIGO,
  DIAS_DO_GRUPO,
  MAX_PESSOAS,
  montarGrupo,
  TITULOS_POR_GRUPO,
} from "@/lib/domain/grupo";
import { refDe } from "@/lib/domain/types";
import type { Voto } from "@/lib/store/estado";

const VALIDADE = DIAS_DO_GRUPO * 24 * 60 * 60;
const LETRAS = "abcdefghjkmnpqrstuvwxyz23456789";
const GRUPOS_POR_HORA = 20;
const MINIMO_DE_TITULOS = 5;

function chaveDo(codigo: string) {
  if (!bancoConfigurado()) throw new Recusa(503, "O modo em grupo ainda não está ligado.");
  if (!CODIGO.test(codigo)) throw new Recusa(404, "Este grupo não existe.");
  return `grupo:${codigo}`;
}

async function lerCampos(chave: string) {
  const campos = comoCampos((await redis(["HGETALL", chave]))[0]);
  if (!campos.titulos) throw new Recusa(404, "Este grupo não existe ou já terminou.");
  return campos;
}

export async function criarGrupo(nome: string, filtro: FiltroCartas, ip: string) {
  const codigo = Array.from({ length: 10 }, () => LETRAS[randomInt(LETRAS.length)]).join("");
  const chave = chaveDo(codigo);

  // O endereço de rede só vira uma contagem embaralhada, que some em uma hora.
  const quem = createHash("sha256").update(`${process.env.KV_REST_API_TOKEN}:${ip}`).digest("hex");
  const [feitos] = await redis(["INCR", `limite:${quem}`], ["EXPIRE", `limite:${quem}`, 3600]);
  if (Number(feitos) > GRUPOS_POR_HORA) {
    throw new Recusa(429, "Muitos grupos criados em pouco tempo. Tente mais tarde.");
  }

  const refs = new Set<string>();
  for (let pagina = 1, fim = false; !fim && pagina <= 6 && refs.size < TITULOS_POR_GRUPO; pagina++) {
    const parte = await titulosParaCartas(filtro, pagina);
    parte.titulos.forEach((t) => refs.add(refDe(t)));
    fim = parte.fim;
  }
  if (refs.size < MINIMO_DE_TITULOS) {
    throw new Recusa(422, "Poucos títulos combinam com isso. Mude o gênero ou os streamings.");
  }
  const titulos = [...refs].slice(0, TITULOS_POR_GRUPO);

  const pessoa = randomUUID();
  await redis(
    ["HSET", chave, "titulos", titulos.join(","), campoPessoa(pessoa), nome],
    ["EXPIRE", chave, VALIDADE],
  );
  return { codigo, pessoa };
}

export async function verGrupo(codigo: string, pessoa: string | null) {
  return montarGrupo(await lerCampos(chaveDo(codigo)), pessoa);
}

export async function entrar(codigo: string, nome: string) {
  const chave = chaveDo(codigo);
  const pessoas = Object.keys(await lerCampos(chave)).filter((c) => c.startsWith("p:"));
  if (pessoas.length >= MAX_PESSOAS) {
    throw new Recusa(409, `Este grupo já tem ${MAX_PESSOAS} pessoas.`);
  }
  const pessoa = randomUUID();
  await redis(["HSET", chave, campoPessoa(pessoa), nome]);
  return { pessoa };
}

/** Voto nulo desfaz o anterior. Cada voto é um campo, então votos simultâneos não se perdem. */
export async function votar(codigo: string, pessoa: string, titulo: string, voto: Voto | null) {
  const chave = chaveDo(codigo);
  const [guardados] = await redis(["HMGET", chave, "titulos", campoPessoa(pessoa)]);
  const [titulos, nome] = guardados as (string | null)[];
  if (!titulos) throw new Recusa(404, "Este grupo não existe ou já terminou.");
  if (!nome) throw new Recusa(403, "Entre no grupo para votar.");
  if (!titulos.split(",").includes(titulo)) throw new Recusa(400, "Este título não está no grupo.");
  const campo = campoVoto(pessoa, titulo);
  const [, , campos] = await redis(
    voto ? ["HSET", chave, campo, voto] : ["HDEL", chave, campo],
    ["EXPIRE", chave, VALIDADE],
    ["HGETALL", chave],
  );
  return montarGrupo(comoCampos(campos), pessoa);
}
