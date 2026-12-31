"use client";

import Link from "next/link";
import { FaCodeCompare } from "react-icons/fa6";
import { useEstado } from "@/lib/store/usar-estado";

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
