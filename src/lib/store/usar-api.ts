"use client";

import { useEffect, useState } from "react";

export type Consulta<T> =
  | { situacao: "carregando" }
  | { situacao: "erro" }
  | { situacao: "pronto"; dados: T };

/** GET na API do próprio site. Com url null, não consulta nada. */
export function useApi<T>(url: string | null) {
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState<{ de: string; consulta: Consulta<T> } | null>(null);
  const de = `${tentativa}:${url}`;

  useEffect(() => {
    if (!url) return;
    const controle = new AbortController();
    fetch(url, { signal: controle.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        setResultado({ de, consulta: { situacao: "pronto", dados: (await r.json()) as T } });
      })
      .catch(() => {
        if (!controle.signal.aborted) setResultado({ de, consulta: { situacao: "erro" } });
      });
    return () => controle.abort();
  }, [url, de]);

  // Um resultado de outra url não vale para a atual.
  const consulta: Consulta<T> =
    resultado?.de === de ? resultado.consulta : { situacao: "carregando" };
  return { consulta, repetir: () => setTentativa((n) => n + 1) };
}
