"use client";

import { FaCheck, FaCodeCompare, FaPlus, FaRegStar, FaStar } from "react-icons/fa6";
import { refDe } from "@/lib/domain/types";
import {
  acharNaLista,
  alternarDuvida,
  avaliar,
  marcar,
  MAX_DUVIDA,
  type ResumoTitulo,
} from "@/lib/store/estado";
import { atualizar, useEstado } from "@/lib/store/usar-estado";

export function BotoesLista({ titulo }: { titulo: ResumoTitulo }) {
  const estado = useEstado();
  const item = estado && acharNaLista(estado, titulo);
  return (
    <>
      {(["quero", "vi"] as const).map((situacao) => {
        const ativo = item?.situacao === situacao;
        return (
          <button
            key={situacao}
            type="button"
            aria-pressed={ativo}
            disabled={!estado}
            onClick={() => atualizar((e) => marcar(e, titulo, situacao, Date.now()))}
            className="botao botao-linha"
          >
            {ativo ? <FaCheck aria-hidden="true" /> : <FaPlus aria-hidden="true" />}
            {situacao === "quero" ? "Quero ver" : "Já vi"}
          </button>
        );
      })}
    </>
  );
}

/** Botão do carrossel, na cor da pasta. */
export function GuardarNaLista({ titulo }: { titulo: ResumoTitulo }) {
  const estado = useEstado();
  const guardado = Boolean(estado && acharNaLista(estado, titulo)?.situacao === "quero");
  return (
    <button
      type="button"
      aria-pressed={guardado}
      disabled={!estado}
      onClick={() => atualizar((e) => marcar(e, titulo, "quero", Date.now()))}
      className="botao border-[1.5px] border-current"
    >
      {guardado ? <FaCheck aria-hidden="true" /> : <FaPlus aria-hidden="true" />} Minha lista
      <span className="sr-only">: {titulo.nome}</span>
    </button>
  );
}

export function BotaoDuvida({ titulo }: { titulo: ResumoTitulo }) {
  const estado = useEstado();
  const ativo = estado?.duvida.includes(refDe(titulo)) ?? false;
  const cheio = !ativo && (estado?.duvida.length ?? 0) >= MAX_DUVIDA;
  return (
    <button
      type="button"
      aria-pressed={ativo}
      disabled={!estado || cheio}
      onClick={() => atualizar((e) => alternarDuvida(e, titulo))}
      className="botao botao-linha disabled:opacity-60"
    >
      <FaCodeCompare aria-hidden="true" />
      {ativo ? "Na comparação" : cheio ? `Comparação cheia (${MAX_DUVIDA})` : "Comparar"}
    </button>
  );
}

export function MinhaNota({ titulo }: { titulo: ResumoTitulo }) {
  const estado = useEstado();
  const minhaNota = (estado && acharNaLista(estado, titulo)?.minhaNota) ?? 0;
  return (
    <div role="group" aria-label={`Minha nota para ${titulo.nome}`} className="flex">
      {[1, 2, 3, 4, 5].map((n) => {
        const Icone = n <= minhaNota ? FaStar : FaRegStar;
        return (
          <button
            key={n}
            type="button"
            aria-pressed={n === minhaNota}
            aria-label={`${n} de 5`}
            disabled={!estado}
            onClick={() => atualizar((e) => avaliar(e, titulo, n, Date.now()))}
            className="grid h-11 w-9 place-items-center rounded-lg text-xl text-verde hover:scale-110"
          >
            <Icone aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
