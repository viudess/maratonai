"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { FaDice } from "react-icons/fa6";
import { duracao, nota } from "@/lib/domain/formato";
import { incluidas } from "@/lib/domain/plataformas";
import { caminhoDe, refDe, type TituloDetalhado } from "@/lib/domain/types";
import { alternarDuvida } from "@/lib/store/estado";
import { useApi } from "@/lib/store/usar-api";
import { atualizar, useEstado } from "@/lib/store/usar-estado";
import { Aviso, Carregando, FalhaDeConexao } from "./Aviso";
import { Poster } from "./Cartao";

export function Comparacao() {
  const estado = useEstado();
  const duvida = estado?.duvida ?? [];
  const { consulta, repetir } = useApi<TituloDetalhado[]>(
    duvida.length ? `/api/titulos?itens=${duvida.join(",")}` : null,
  );
  const [sorteado, setSorteado] = useState<string | null>(null);

  if (!estado) return <Carregando texto="Carregando…" />;
  if (duvida.length === 0) {
    return (
      <Aviso titulo="Escolha o que comparar">
        <p>Toque em “Comparar” na página de um título ou na sua lista. Cabem até quatro.</p>
        <Link href="/minha-lista" className="botao botao-roxo mt-5">
          Abrir minha lista
        </Link>
      </Aviso>
    );
  }
  if (consulta.situacao === "erro") return <FalhaDeConexao repetir={repetir} />;
  if (consulta.situacao === "carregando") return <Carregando texto="Comparando…" />;

  const titulos = consulta.dados;
  const minhas = estado.plataformas;
  const maiorNota = Math.max(...titulos.map((t) => t.nota));

  const linhas: [string, (t: TituloDetalhado) => ReactNode][] = [
    ["Nota", (t) => t.nota > 0 ? (
      <span className={titulos.length > 1 && t.nota === maiorNota ? "font-bold text-verde" : ""}>{nota(t.nota)}</span>
    ) : "Sem nota"],
    ["Duração", (t) =>
      t.duracao ? (t.tipo === "filme" ? duracao(t.duracao) : `${duracao(t.duracao)} por episódio`) : "Não informada"],
    ["Gêneros", (t) => t.generos.join(", ") || "Não informados"],
    ["Classificação", (t) =>
      !t.classificacao ? "Não informada" : t.classificacao.endsWith("L") ? "Livre" : `${t.classificacao.replace("A", "")} anos`],
    ["Na assinatura ou grátis", (t) => {
      const onde = incluidas(t.disponibilidade);
      if (onde.length === 0) return "Em nenhum streaming";
      return (
        <ul>
          {onde.map((p) => (
            <li key={p.chave} className={minhas.includes(p.chave) ? "font-bold text-verde" : ""}>
              {p.nome}
              {minhas.includes(p.chave) && " (você assina)"}
            </li>
          ))}
        </ul>
      );
    }],
  ];

  function sortear() {
    const opcoes = titulos.filter((t) => refDe(t) !== sorteado);
    setSorteado(refDe(opcoes[Math.floor(Math.random() * opcoes.length)]));
  }

  return (
    <>
      {titulos.length > 1 && (
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <button type="button" onClick={sortear} className="botao botao-roxo">
            <FaDice aria-hidden="true" /> Decidir no sorteio
          </button>
          <p role="status" className="text-lg font-semibold">
            {titulos.filter((t) => refDe(t) === sorteado).map((t) => `Deu ${t.nome}!`)}
          </p>
        </div>
      )}
      <div className="trilho pb-4">
        <table className="w-full table-fixed border-separate border-spacing-x-3 text-left align-top" style={{ minWidth: `${8 + titulos.length * 10}rem` }}>
          <thead>
            <tr>
              <th className="w-28 sm:w-40">
                <span className="sr-only">Característica</span>
              </th>
              {titulos.map((t) => (
                <th key={refDe(t)} scope="col" className="align-top font-normal">
                  <div className={`max-w-48 rounded-2xl ${refDe(t) === sorteado ? "ring-4 ring-verde" : ""}`}>
                    <Poster titulo={t} sizes="12rem" />
                  </div>
                  <Link href={caminhoDe(t)} className="titulo mt-3 block text-2xl hover:underline">
                    {t.nome}
                  </Link>
                  <button
                    type="button"
                    onClick={() => atualizar((e) => alternarDuvida(e, t))}
                    aria-label={`Tirar ${t.nome} da comparação`}
                    className="mb-3 min-h-11 text-suave underline hover:text-texto"
                  >
                    Tirar
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map(([rotulo, valor]) => (
              <tr key={rotulo}>
                <th scope="row" className="border-t border-linha py-4 align-top font-normal text-suave">
                  {rotulo}
                </th>
                {titulos.map((t) => (
                  <td key={refDe(t)} className="border-t border-linha py-4 align-top">
                    {valor(t)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
