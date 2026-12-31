import { lerRef, refDe, type RefTitulo, type Titulo } from "@/lib/domain/types";

export interface ItemLista extends Pick<Titulo, "tipo" | "id" | "nome" | "ano" | "poster"> {
  situacao: "quero" | "vi";
  minhaNota: number | null;
  adicionadoEm: number;
}

export interface Estado {
  lista: ItemLista[];
  plataformas: string[];
  /** Mensalidade informada pela pessoa, por plataforma. */
  precos: Record<string, number>;
  /** Títulos em comparação. */
  duvida: string[];
}

export const MAX_DUVIDA = 4;
export const VAZIO: Estado = { lista: [], plataformas: [], precos: {}, duvida: [] };

export type ResumoTitulo = Pick<Titulo, "tipo" | "id" | "nome" | "ano" | "poster">;

const objeto = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};

const textos = (v: unknown) =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string"))] : [];

const notaValida = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5;

/** O localStorage pode ter dados antigos ou editados: aproveita só o que é válido. */
export function lerEstado(texto: string | null): Estado {
  let bruto: Record<string, unknown>;
  try {
    bruto = objeto(JSON.parse(texto ?? "{}"));
  } catch {
    return VAZIO;
  }
  const lista = (Array.isArray(bruto.lista) ? bruto.lista : []).flatMap((x): ItemLista[] => {
    const i = objeto(x);
    const ref = lerRef(`${i.tipo}-${i.id}`);
    if (!ref || typeof i.nome !== "string") return [];
    return [
      {
        ...ref,
        nome: i.nome,
        ano: typeof i.ano === "number" ? i.ano : null,
        poster: typeof i.poster === "string" ? i.poster : null,
        situacao: i.situacao === "vi" ? "vi" : "quero",
        minhaNota: notaValida(i.minhaNota) ? i.minhaNota : null,
        adicionadoEm: typeof i.adicionadoEm === "number" ? i.adicionadoEm : 0,
      },
    ];
  });
  return {
    lista,
    plataformas: textos(bruto.plataformas),
    precos: Object.fromEntries(
      Object.entries(objeto(bruto.precos)).filter(
        (par): par is [string, number] => typeof par[1] === "number" && par[1] > 0,
      ),
    ),
    duvida: textos(bruto.duvida).filter(lerRef).slice(0, MAX_DUVIDA),
  };
}

const alternar = (lista: string[], valor: string) =>
  lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];

export const acharNaLista = (e: Estado, ref: RefTitulo) =>
  e.lista.find((i) => refDe(i) === refDe(ref));

/** Marca a situação; marcar de novo a mesma remove da lista. */
export function marcar(
  e: Estado,
  t: ResumoTitulo,
  situacao: ItemLista["situacao"],
  agora: number,
): Estado {
  const atual = acharNaLista(e, t);
  if (atual?.situacao === situacao) return remover(e, t);
  if (atual) {
    return {
      ...e,
      lista: e.lista.map((i) =>
        i === atual ? { ...i, situacao, minhaNota: situacao === "vi" ? i.minhaNota : null } : i,
      ),
    };
  }
  const { tipo, id, nome, ano, poster } = t;
  return {
    ...e,
    lista: [
      { tipo, id, nome, ano, poster, situacao, minhaNota: null, adicionadoEm: agora },
      ...e.lista,
    ],
  };
}

export const remover = (e: Estado, ref: RefTitulo): Estado => ({
  ...e,
  lista: e.lista.filter((i) => refDe(i) !== refDe(ref)),
});

/** Dar nota implica já ter visto. */
export function avaliar(e: Estado, t: ResumoTitulo, minhaNota: number, agora: number): Estado {
  const comItem = acharNaLista(e, t)?.situacao === "vi" ? e : marcar(e, t, "vi", agora);
  return {
    ...comItem,
    lista: comItem.lista.map((i) => (refDe(i) === refDe(t) ? { ...i, minhaNota } : i)),
  };
}

export const alternarPlataforma = (e: Estado, chave: string): Estado => ({
  ...e,
  plataformas: alternar(e.plataformas, chave),
});

export function definirPreco(e: Estado, chave: string, preco: number | null): Estado {
  const precos = { ...e.precos };
  if (preco !== null && preco > 0) precos[chave] = preco;
  else delete precos[chave];
  return { ...e, precos };
}

export function alternarDuvida(e: Estado, ref: RefTitulo): Estado {
  const duvida = alternar(e.duvida, refDe(ref));
  return duvida.length > MAX_DUVIDA ? e : { ...e, duvida };
}
