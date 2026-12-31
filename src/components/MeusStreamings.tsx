"use client";

import { useState } from "react";
import { FaCheck } from "react-icons/fa6";
import { plural } from "@/lib/domain/formato";
import type { Plataforma } from "@/lib/domain/types";
import { alternarPlataforma } from "@/lib/store/estado";
import { useApi } from "@/lib/store/usar-api";
import { atualizar, useEstado } from "@/lib/store/usar-estado";
import { Carregando, FalhaDeConexao } from "./Aviso";
import { LogoPlataforma } from "./LogoPlataforma";

const PRIMEIRAS = 18;
const PRIMEIRAS_NO_CELULAR = 12;

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function MeusStreamings() {
  const estado = useEstado();
  const { consulta, repetir } = useApi<Plataforma[]>("/api/plataformas");
  const [filtro, setFiltro] = useState("");
  const [todas, setTodas] = useState(false);

  if (consulta.situacao === "erro") return <FalhaDeConexao repetir={repetir} />;
  if (!estado || consulta.situacao === "carregando") return <Carregando texto="Carregando streamings…" />;

  const minhas = new Set(estado.plataformas);
  const achadas = consulta.dados.filter((p) => normalizar(p.nome).includes(normalizar(filtro.trim())));
  // As mais relevantes no Brasil vêm primeiro; as marcadas aparecem sempre.
  const visiveis =
    todas || filtro ? achadas : achadas.filter((p, i) => i < PRIMEIRAS || minhas.has(p.chave));

  const encurtar = !todas && !filtro;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-4">
        <label className="w-full sm:w-80">
          <span className="sr-only">Procurar streaming</span>
          <input
            type="search"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Procurar streaming"
            className="campo"
          />
        </label>
        <p role="status" className="text-suave">
          {plural(minhas.size, "marcado", "marcados")}
        </p>
      </div>
      <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        {visiveis.map((p, i) => {
          const ativa = minhas.has(p.chave);
          return (
            <li key={p.chave} className={encurtar && i >= PRIMEIRAS_NO_CELULAR && !ativa ? "max-sm:hidden" : ""}>
              <button
                type="button"
                aria-pressed={ativa}
                onClick={() => atualizar((e) => alternarPlataforma(e, p.chave))}
                className="relative flex h-full w-full items-center gap-4 rounded-2xl border-2 border-transparent bg-painel p-3 text-left hover:border-linha aria-pressed:border-verde max-sm:flex-col max-sm:gap-2 max-sm:px-1.5 max-sm:text-center"
              >
                <LogoPlataforma plataforma={p} className="size-14 sm:size-12" />
                <span className="flex-1 font-semibold leading-tight max-sm:line-clamp-2 max-sm:text-sm">{p.nome}</span>
                {ativa && (
                  <span
                    className="mr-2 grid place-items-center text-verde max-sm:absolute max-sm:right-1.5 max-sm:top-1.5 max-sm:mr-0 max-sm:size-6 max-sm:rounded-full max-sm:bg-verde max-sm:text-xs max-sm:text-[#04150c]"
                    aria-hidden="true"
                  >
                    <FaCheck />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {visiveis.length === 0 && <p className="text-suave">Nenhum streaming com esse nome.</p>}
      {encurtar && achadas.length > PRIMEIRAS_NO_CELULAR && (
        <button
          type="button"
          onClick={() => setTodas(true)}
          className={`botao botao-linha mt-6 ${visiveis.length < achadas.length ? "" : "sm:hidden"}`}
        >
          Mostrar todos ({achadas.length})
        </button>
      )}
    </>
  );
}
