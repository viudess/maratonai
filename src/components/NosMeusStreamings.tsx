"use client";

import Link from "next/link";
import type { Titulo } from "@/lib/domain/types";
import { useApi } from "@/lib/store/usar-api";
import { useEstado } from "@/lib/store/usar-estado";
import { FileiraCarregando } from "./Cartao";
import { Fileira } from "./Fileira";

export const paramPlataformas = (chaves: readonly string[]) =>
  encodeURIComponent([...chaves].sort().join(","));

export function NosMeusStreamings() {
  const minhas = useEstado()?.plataformas;
  const { consulta } = useApi<Titulo[]>(
    minhas?.length ? `/api/incluidos?plataformas=${paramPlataformas(minhas)}` : null,
  );

  if (!minhas?.length) return null;
  if (consulta.situacao === "carregando") return <FileiraCarregando />;
  // A página tem outras fileiras: uma falha aqui não precisa interromper a visita.
  if (consulta.situacao === "erro") return null;
  return <Fileira nome="Nos seus streamings" titulos={consulta.dados} />;
}

/** Fica no fim do início: antes de pedir algo, o site mostra o que tem. */
export function ConviteStreamings() {
  if (useEstado()?.plataformas.length !== 0) return null;
  return (
      <div className="flex flex-col gap-4 rounded-3xl border-2 border-linha p-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl">
          <strong className="titulo block text-2xl">Quais streamings você assina?</strong>
          <span className="mt-1 block text-suave">
            Marque uma vez e o site mostra primeiro o que você já pode ver.
          </span>
        </p>
        <Link href="/meus-streamings" className="botao botao-linha shrink-0">
          Marcar meus streamings
        </Link>
      </div>
  );
}
