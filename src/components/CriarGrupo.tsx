"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MAX_NOME } from "@/lib/domain/grupo";
import { medir } from "@/lib/medir";
import { entrarNoGrupo } from "@/lib/store/estado";
import { atualizar, useEstado } from "@/lib/store/usar-estado";
import { enviar } from "@/lib/store/usar-grupo";
import { CamposFiltro, FILTRO_INICIAL } from "./FiltroCartas";

export function CampoApelido() {
  return (
    <label className="block">
      <span className="mb-1 block font-semibold">Como o grupo te chama?</span>
      <input
        name="nome"
        required
        maxLength={MAX_NOME}
        autoComplete="given-name"
        placeholder="Seu primeiro nome ou apelido"
        className="campo min-h-12"
      />
    </label>
  );
}

/** Envia um formulário uma vez só e guarda a mensagem de erro. */
export function useEnvio(executar: (nome: string) => Promise<void>) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  async function aoEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    const nome = String(new FormData(e.currentTarget).get("nome")).trim();
    if (!nome) return setErro("Escreva um nome ou apelido.");
    setEnviando(true);
    setErro("");
    try {
      await executar(nome);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Algo falhou aqui. Tente de novo.");
      setEnviando(false);
    }
  }
  return { enviando, erro, aoEnviar };
}

export function CriarGrupo() {
  const estado = useEstado();
  const rota = useRouter();
  const [filtro, setFiltro] = useState(FILTRO_INICIAL);
  const { enviando, erro, aoEnviar } = useEnvio(async (nome) => {
    const { codigo, pessoa } = await enviar<{ codigo: string; pessoa: string }>("/api/grupo", {
      nome,
      tipo: filtro.tipo,
      genero: filtro.genero || undefined,
      plataformas: filtro.soMeus ? (estado?.plataformas ?? []) : [],
    });
    atualizar((e) => entrarNoGrupo(e, { codigo, pessoa, entrouEm: Date.now() }));
    medir("grupo-criado");
    rota.push(`/grupo/${codigo}`);
  });

  return (
    <>
      <form onSubmit={aoEnviar} className="space-y-5">
        <CampoApelido />
        <fieldset>
          <legend className="mb-1 font-semibold">O que vocês querem ver?</legend>
          <div className="grid grid-cols-2 gap-x-3">
            <CamposFiltro
              filtro={filtro}
              mudar={setFiltro}
              temStreamings={Boolean(estado?.plataformas.length)}
            />
          </div>
        </fieldset>
        <button
          type="submit"
          disabled={!estado || enviando}
          className="botao min-h-12 bg-white px-6 text-[#2b0072] hover:bg-verde disabled:opacity-70"
        >
          {enviando ? "Separando as cartas…" : "Criar grupo"}
        </button>
        <p role="alert" className="font-semibold empty:hidden">
          {erro}
        </p>
      </form>
      {estado && estado.grupos.length > 0 && (
        <div className="mt-8 border-t border-white/25 pt-5">
          <h2 className="font-bold">Seus grupos</h2>
          <ul>
            {estado.grupos.slice(0, 4).map((g) => (
              <li key={g.codigo}>
                <Link href={`/grupo/${g.codigo}`} className="inline-flex min-h-11 items-center underline">
                  Grupo de{" "}
                  {new Date(g.entrouEm).toLocaleString("pt-BR", {
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
