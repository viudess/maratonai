"use client";

import { useEffect } from "react";
import type { Evento } from "@/lib/domain/metricas";
import { jaMedidos, medir } from "@/lib/medir";

/** Conta que esta parte do site foi aberta. */
export function Medir({ evento }: { evento: Evento }) {
  useEffect(() => medir(evento), [evento]);
  return null;
}

/** Abrir um título conta de novo, à parte, para quem veio do fim do quiz. */
export function MedirOnde() {
  useEffect(() => {
    medir("onde-assistir");
    try {
      if (jaMedidos().includes("quiz-terminou")) medir("quiz-onde");
    } catch {
      // Armazenamento bloqueado.
    }
  }, []);
  return null;
}
