"use client";

import Form from "next/form";
import { useState, type ReactNode } from "react";
import { FaChevronDown, FaMagnifyingGlass } from "react-icons/fa6";
import {
  CLASSIFICACOES,
  DURACOES,
  NOTAS,
  ORDENS,
  type Busca,
} from "@/lib/domain/busca";
import { duracao } from "@/lib/domain/formato";
import { GENEROS } from "@/lib/domain/generos";
import type { Plataforma } from "@/lib/domain/types";
import { Atalhos } from "./Atalhos";

type Opcao = readonly [valor: string | number, nome: string];

export function FormularioBusca({ busca, plataformas }: { busca: Busca; plataformas: Plataforma[] }) {
  const [texto, setTexto] = useState(busca.texto);
  const porNome = texto.trim() !== "";
  const ativos = [busca.genero, busca.nota, busca.duracao, busca.classificacao, busca.plataforma].some(Boolean);
  const quantos = [busca.tipo, busca.ano, busca.genero, busca.nota, busca.duracao, busca.classificacao, busca.plataforma].filter(Boolean).length;
  const [aberto, setAberto] = useState(false);

  return (
    <Form action="/buscar">
      <div className="flex gap-2">
        <label className="flex-1">
          <span className="sr-only">Nome do filme ou da série</span>
          <input
            type="search"
            name="q"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={100}
            placeholder="Nome do filme ou da série"
            className="campo min-h-12 border-roxo text-lg sm:min-h-14"
          />
        </label>
        <button type="submit" className="botao botao-roxo min-h-12 px-5 sm:min-h-14 sm:px-6">
          <FaMagnifyingGlass aria-hidden="true" />
          <span className="max-sm:sr-only">Buscar</span>
        </button>
      </div>

      <div className="mt-3">
        <Atalhos busca={busca} />
      </div>
      {/* No celular, os filtros ficam recolhidos para os resultados aparecerem logo. */}
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls="filtros"
        onClick={() => setAberto((a) => !a)}
        className="mt-1 flex min-h-11 items-center gap-2 font-semibold text-lilas hover:underline sm:hidden"
      >
        {aberto ? "Esconder filtros" : `Mais filtros${quantos ? ` (${quantos})` : ""}`}
        <FaChevronDown className={`size-3.5 ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div id="filtros" className={aberto ? "" : "max-sm:hidden"}>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <Selecao nome="tipo" rotulo="Tipo" todos="Filmes e séries" valor={busca.tipo} opcoes={[["filme", "Filmes"], ["serie", "Séries"]]} />
        <Rotulo texto="Ano">
          <input type="number" name="ano" min={1880} max={2100} defaultValue={busca.ano} placeholder="Qualquer" className="campo" />
        </Rotulo>
        {/* O TMDB não combina busca por nome com estes filtros. */}
        {!porNome && (
          <>
            <Selecao nome="plataforma" rotulo="Streaming" todos="Todos" valor={busca.plataforma} opcoes={plataformas.map((p) => [p.chave, p.nome])} />
            <Selecao nome="genero" rotulo="Gênero" todos="Todos" valor={busca.genero} opcoes={GENEROS.map((g) => [g.slug, g.nome])} />
            <Selecao nome="nota" rotulo="Nota" todos="Qualquer" valor={busca.nota} opcoes={NOTAS.map((n) => [n, `${n} ou mais`])} />
            <Selecao nome="duracao" rotulo="Duração" todos="Qualquer" valor={busca.duracao} opcoes={DURACOES.map((d) => [d, `Até ${duracao(d)}`])} />
            <Selecao nome="classificacao" rotulo="Classificação (só filmes)" todos="Qualquer" valor={busca.classificacao} opcoes={CLASSIFICACOES.map((c) => [c, c === "L" ? "Livre" : `Até ${c} anos`])} />
            <Selecao nome="ordem" rotulo="Ordenar por" valor={busca.ordem} opcoes={Object.entries(ORDENS)} />
          </>
        )}
      </div>
      {porNome ? (
        <p className="mt-3 text-sm text-suave">
          Para filtrar por streaming, gênero, nota ou duração, deixe o nome em branco.
        </p>
      ) : (
        <button type="submit" className="botao botao-linha mt-4">
          {ativos ? "Atualizar filtros" : "Aplicar filtros"}
        </button>
      )}
      </div>
    </Form>
  );
}

const Rotulo = ({ texto, children }: { texto: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1 block text-sm text-suave">{texto}</span>
    {children}
  </label>
);

function Selecao({ nome, rotulo, todos, valor, opcoes }: {
  nome: string;
  rotulo: string;
  todos?: string;
  valor?: string | number | null;
  opcoes: readonly Opcao[];
}) {
  return (
    <Rotulo texto={rotulo}>
      <select name={nome} defaultValue={valor ?? ""} className="campo">
        {todos && <option value="">{todos}</option>}
        {/* Mantém um valor vindo da URL mesmo que não esteja na lista. */}
        {valor && !opcoes.some(([v]) => String(v) === String(valor)) && <option value={valor}>{valor}</option>}
        {opcoes.map(([v, n]) => (
          <option key={v} value={v}>
            {n}
          </option>
        ))}
      </select>
    </Rotulo>
  );
}
