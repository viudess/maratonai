"use client";

import { useSyncExternalStore } from "react";
import { lerEstado, VAZIO, type Estado } from "./estado";

const CHAVE = "maratonai:v1";
const ouvintes = new Set<() => void>();
let atual: Estado | null = null;

function ler(): Estado {
  if (!atual) {
    try {
      atual = lerEstado(localStorage.getItem(CHAVE));
    } catch {
      // Navegador com armazenamento bloqueado: funciona só nesta visita.
      atual = VAZIO;
    }
  }
  return atual;
}

function aoMudarEmOutraAba(evento: StorageEvent) {
  if (evento.key !== CHAVE && evento.key !== null) return;
  atual = lerEstado(evento.newValue);
  ouvintes.forEach((avisar) => avisar());
}

function assinar(avisar: () => void) {
  if (ouvintes.size === 0) window.addEventListener("storage", aoMudarEmOutraAba);
  ouvintes.add(avisar);
  return () => {
    ouvintes.delete(avisar);
    if (ouvintes.size === 0) window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

export function atualizar(mudar: (estado: Estado) => Estado) {
  atual = mudar(ler());
  try {
    localStorage.setItem(CHAVE, JSON.stringify(atual));
  } catch {
    // Sem espaço ou bloqueado: mantém em memória.
  }
  ouvintes.forEach((avisar) => avisar());
}

/** null enquanto a página ainda não leu o navegador (no servidor e na hidratação). */
export const useEstado = () => useSyncExternalStore<Estado | null>(assinar, ler, () => null);
