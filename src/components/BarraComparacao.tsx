"use client";

import Link from "next/link";
import { FaCodeCompare } from "react-icons/fa6";
import { useEstado } from "@/lib/store/usar-estado";

/** Na página do título, o atalho fica junto do botão "Comparar", sem cobrir nada. */
export function LinkComparacao() {
  const quantos = useEstado()?.duvida.length ?? 0;
  if (quantos === 0) return null;
  return (
    <Link
      href="/comparar"
      className="flex min-h-11 w-fit items-center gap-2 font-semibold text-verde hover:underline"
    >
      <FaCodeCompare aria-hidden="true" /> Ver comparação ({quantos})
    </Link>
  );
}

/** Atalho para quem tocou em "Comparar" saber onde ver o resultado. */
export function BarraComparacao() {
  const quantos = useEstado()?.duvida.length ?? 0;
  if (quantos === 0) return null;
  return (
    <Link
      href="/comparar"
      className="surgir botao fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 min-h-12 bg-verde text-[#04150c] shadow-lg shadow-black/50 hover:bg-white lg:right-6 lg:bottom-6"
    >
      <FaCodeCompare aria-hidden="true" /> Ver comparação ({quantos})
    </Link>
  );
}
