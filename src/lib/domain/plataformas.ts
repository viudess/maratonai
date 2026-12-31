import type { Disponibilidade, Plataforma, PlataformaCatalogo } from "./types";

export interface PlataformaBruta {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
}

/**
 * Planos com anúncios aparecem como outra plataforma no TMDB, mas para quem
 * assina é o mesmo serviço. Já os canais vendidos dentro de outro serviço
 * (ex.: "X Amazon Channel") são assinaturas à parte e continuam separados.
 */
const nomeBase = (nome: string) =>
  nome.replace(/\s+(?:(?:standard|basic)\s+)?with ads$/i, "").trim();

export const chaveDe = (nome: string) =>
  nomeBase(nome)
    .replace(/\+/g, " plus")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function agrupar(brutas: PlataformaBruta[]): PlataformaCatalogo[] {
  const porChave = new Map<string, PlataformaCatalogo>();
  for (const bruta of brutas) {
    const chave = chaveDe(bruta.provider_name);
    const existente = porChave.get(chave);
    if (!existente) {
      porChave.set(chave, {
        chave,
        nome: nomeBase(bruta.provider_name),
        logo: bruta.logo_path,
        ids: [bruta.provider_id],
      });
    } else if (!existente.ids.includes(bruta.provider_id)) {
      existente.ids.push(bruta.provider_id);
    }
  }
  return [...porChave.values()];
}

export const semIds = ({ chave, nome, logo }: PlataformaCatalogo): Plataforma => ({
  chave,
  nome,
  logo,
});

/** Onde dá para ver sem pagar por título: assinatura ou serviço gratuito. */
export function incluidas(d: Disponibilidade): Plataforma[] {
  const vistas = new Set<string>();
  return [...d.streaming, ...d.gratis].filter((p) => {
    if (vistas.has(p.chave)) return false;
    vistas.add(p.chave);
    return true;
  });
}

/** O que a pessoa já assina nunca pode ficar escondido no celular. */
export const minhasPrimeiro = (plataformas: Plataforma[], minhas: string[]) => [
  ...plataformas.filter((p) => minhas.includes(p.chave)),
  ...plataformas.filter((p) => !minhas.includes(p.chave)),
];
