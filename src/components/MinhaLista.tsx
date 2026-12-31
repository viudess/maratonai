"use client";

import Link from "next/link";
import { useState } from "react";
import { FaDice, FaXmark } from "react-icons/fa6";
import { refDe } from "@/lib/domain/types";
import { remover, type ItemLista } from "@/lib/store/estado";
import { atualizar, useEstado } from "@/lib/store/usar-estado";
import { BotaoDuvida, MinhaNota } from "./AcoesTitulo";
import { Aviso, Carregando } from "./Aviso";
import { Cartao } from "./Cartao";

const ABAS = { quero: "Quero ver", vi: "Já vi" } as const;

export function MinhaLista() {
  const estado = useEstado();
  const [aba, setAba] = useState<ItemLista["situacao"]>("quero");
  const [sorteado, setSorteado] = useState<string | null>(null);
  if (!estado) return <Carregando texto="Abrindo sua lista…" />;

  const itens = estado.lista.filter((i) => i.situacao === aba);
  const escolhido = itens.find((i) => refDe(i) === sorteado);

  function sortear() {
    // Evita repetir o último, para o botão nunca parecer parado.
    const opcoes = itens.filter((i) => refDe(i) !== sorteado);
    setSorteado(refDe(opcoes[Math.floor(Math.random() * opcoes.length)]));
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Mostrar" className="flex gap-2">
          {(Object.keys(ABAS) as (keyof typeof ABAS)[]).map((a) => (
            <button key={a} type="button" aria-pressed={aba === a} onClick={() => setAba(a)} className="botao botao-linha">
              {ABAS[a]} ({estado.lista.filter((i) => i.situacao === a).length})
            </button>
          ))}
        </div>
        {aba === "quero" && itens.length > 1 && (
          <button type="button" onClick={sortear} className="botao botao-roxo">
            <FaDice aria-hidden="true" /> Sortear um
          </button>
        )}
        {estado.duvida.length > 0 && (
          <Link href="/comparar" className="botao botao-linha">
            Ver comparação ({estado.duvida.length})
          </Link>
        )}
      </div>

      <div role="status">
        {aba === "quero" && escolhido && (
          <div key={sorteado} className="surgir mb-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-roxo p-6">
            <p>
              Hoje é dia de
              <strong className="titulo mt-1 block text-4xl">{escolhido.nome}</strong>
            </p>
            <Link href={`/${escolhido.tipo}/${escolhido.id}`} className="botao bg-white text-[#2b0072] hover:bg-verde">
              Ver onde assistir
            </Link>
          </div>
        )}
      </div>

      {itens.length === 0 ? (
        <Aviso titulo={aba === "quero" ? "Nada guardado ainda" : "Nenhum título visto ainda"}>
          <p>
            {aba === "quero"
              ? "Toque em “Quero ver” em qualquer filme ou série para guardar aqui."
              : "Marque “Já vi” e dê sua nota. O quiz deixa de sugerir o que você já viu."}
          </p>
          <Link href="/escolher" className="botao botao-roxo mt-5">
            Me ajuda a escolher
          </Link>
        </Aviso>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 xs:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {itens.map((i) => (
            <li key={refDe(i)} className="relative flex flex-col">
              <Cartao titulo={i} />
              <button
                type="button"
                onClick={() => atualizar((e) => remover(e, i))}
                aria-label={`Tirar ${i.nome} da lista`}
                className="absolute right-2 top-2 grid size-10 place-items-center rounded-full bg-fundo/85 hover:bg-fundo"
              >
                <FaXmark aria-hidden="true" />
              </button>
              <div className="mt-auto pt-3">
                {aba === "vi" ? <MinhaNota titulo={i} /> : <BotaoDuvida titulo={i} />}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-12 text-sm text-suave">
        A lista fica salva só neste navegador. Limpar os dados do navegador apaga a lista.
      </p>
    </>
  );
}
