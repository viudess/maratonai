"use client";

import { useEffect, useState } from "react";
import type { Grupo } from "@/lib/domain/grupo";

export class FalhaApi extends Error {
  constructor(
    readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

async function ler<T>(resposta: Response): Promise<T> {
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new FalhaApi(resposta.status, corpo?.erro ?? "Algo falhou aqui. Tente de novo.");
  }
  return corpo as T;
}

export const enviar = async <T,>(url: string, dados: unknown) =>
  ler<T>(
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(dados),
    }),
  );

const RAPIDO = 3000;
const LENTO = 15000;
/** Depois de tantas consultas sem novidade, passa a perguntar menos. */
const PACIENCIA = 40;

/** Mantém o grupo atualizado enquanto a página está à vista. */
export function useGrupo(codigo: string, pessoa: string | null) {
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [erro, setErro] = useState<FalhaApi | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    let relogio: ReturnType<typeof setTimeout> | undefined;
    let anterior = "";
    let iguais = 0;
    let falhas = 0;
    let buscando = false;

    async function buscar() {
      clearTimeout(relogio);
      if (document.hidden || buscando) return;
      buscando = true;
      let seguir = true;
      try {
        const novo = await ler<Grupo>(
          await fetch(`/api/grupo/${codigo}`, {
            headers: pessoa ? { "x-pessoa": pessoa } : {},
            signal: controle.signal,
          }),
        );
        const texto = JSON.stringify(novo);
        iguais = texto === anterior ? iguais + 1 : 0;
        anterior = texto;
        falhas = 0;
        setGrupo(novo);
        setErro(null);
      } catch (e) {
        if (controle.signal.aborted) return;
        const definitivo = e instanceof FalhaApi && e.status < 500;
        // Uma queda rápida da conexão não precisa tirar as cartas da tela.
        if (definitivo || ++falhas >= 3 || !anterior) {
          setErro(e instanceof FalhaApi ? e : new FalhaApi(0, "Sem conexão com o grupo."));
        }
        seguir = !definitivo;
      } finally {
        buscando = false;
      }
      if (seguir) relogio = setTimeout(buscar, iguais > PACIENCIA || falhas > 2 ? LENTO : RAPIDO);
    }

    const aoVoltar = () => {
      iguais = 0;
      buscar();
    };
    buscar();
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      controle.abort();
      clearTimeout(relogio);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [codigo, pessoa, tentativa]);

  return { grupo, erro, setGrupo, repetir: () => setTentativa((n) => n + 1) };
}
