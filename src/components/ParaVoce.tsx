"use client";

import { motivoDe, motivoGeral, type Indicacao } from "@/lib/domain/para-voce";
import { refDe } from "@/lib/domain/types";
import { decididos, type Estado, type ItemLista } from "@/lib/store/estado";
import { useApi } from "@/lib/store/usar-api";
import { useEstado } from "@/lib/store/usar-estado";
import { Fileira } from "./Fileira";
import { paramPlataformas } from "./NosMeusStreamings";

const refsDe = (itens: ItemLista[], max: number) =>
  itens.slice(0, max).map(refDe).join(",");

function urlDe({ lista, plataformas }: Estado) {
  const comNota = lista.filter((i) => i.minhaNota !== null);
  const gostei = comNota
    .filter((i) => i.minhaNota! >= 4)
    .sort((a, b) => b.minhaNota! - a.minhaNota! || b.adicionadoEm - a.adicionadoEm);
  if (gostei.length === 0) return null;
  const evitei = comNota.filter((i) => i.minhaNota! <= 2);
  return `/api/para-voce?gostei=${refsDe(gostei, 10)}&evitei=${refsDe(evitei, 5)}&plataformas=${paramPlataformas(plataformas)}`;
}

/** Só aparece para quem já deu nota 4 ou 5 a alguma coisa. */
export function ParaVoce() {
  const estado = useEstado();
  const { consulta } = useApi<Indicacao[]>(estado && urlDe(estado));
  // A página tem outras fileiras: sem esta, a visita segue normal.
  if (!estado || consulta.situacao !== "pronto") return null;
  const fora = decididos(estado);
  const novas = consulta.dados.filter((i) => !fora.has(refDe(i.titulo)));
  return (
    <Fileira
      nome="Para você"
      titulos={novas.map((i) => i.titulo)}
      motivos={Object.fromEntries(novas.map((i) => [refDe(i.titulo), motivoDe(i.por)]))}
      motivoGeral={motivoGeral(novas)}
    />
  );
}
