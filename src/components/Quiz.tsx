"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaArrowLeft, FaCheck } from "react-icons/fa6";
import { duracao, nota } from "@/lib/domain/formato";
import { incluidas } from "@/lib/domain/plataformas";
import {
  COMPANHIAS,
  HUMORES,
  TEMPOS,
  type Respostas,
  type Sugestao,
} from "@/lib/domain/sugestoes";
import { caminhoDe, refDe } from "@/lib/domain/types";
import { medir } from "@/lib/medir";
import { useApi } from "@/lib/store/usar-api";
import { useEstado } from "@/lib/store/usar-estado";
import { BotoesLista } from "./AcoesTitulo";
import { Aviso, Carregando, FalhaDeConexao } from "./Aviso";
import { Poster } from "./Cartao";
import { LogoPlataforma } from "./LogoPlataforma";
import { Pasta } from "./Pasta";
import { TextoRetratil } from "./Retratil";

interface Opcao {
  valor: string;
  nome: string;
  detalhe?: string;
}

const opcoes = (o: Record<string, { nome: string; detalhe?: string }>): Opcao[] =>
  Object.entries(o).map(([valor, { nome, detalhe }]) => ({ valor, nome, detalhe }));

const PERGUNTAS: { campo: keyof Respostas; texto: string; opcoes: Opcao[] }[] = [
  { campo: "humor", texto: "O que você quer sentir?", opcoes: opcoes(HUMORES) },
  { campo: "tempo", texto: "Quanto tempo você tem?", opcoes: opcoes(TEMPOS) },
  { campo: "companhia", texto: "Quem vai assistir?", opcoes: opcoes(COMPANHIAS) },
  {
    campo: "tipo",
    texto: "Filme ou série?",
    opcoes: [
      { valor: "filme", nome: "Filme" },
      { valor: "serie", nome: "Série" },
      { valor: "tanto-faz", nome: "Tanto faz" },
    ],
  },
];

export function Quiz() {
  const humorInicial = useSearchParams().get("humor");
  const [respostas, setRespostas] = useState<Partial<Respostas>>(() =>
    humorInicial && humorInicial in HUMORES
      ? { humor: humorInicial as Respostas["humor"] }
      : {},
  );
  const etapa = PERGUNTAS.findIndex((p) => !respostas[p.campo]);
  const titulo = useRef<HTMLHeadingElement>(null);
  const primeira = useRef(true);

  // Leva o foco para a pergunta nova, para quem usa teclado ou leitor de tela.
  useEffect(() => {
    if (primeira.current) primeira.current = false;
    else titulo.current?.focus();
  }, [etapa]);

  if (etapa === -1) {
    return <Resultado respostas={respostas as Respostas} recomecar={() => setRespostas({})} />;
  }

  const pergunta = PERGUNTAS[etapa];
  const voltar = () =>
    setRespostas((r) => ({ ...r, [PERGUNTAS[etapa - 1].campo]: undefined }));

  return (
    <div className="mx-auto max-w-4xl">
      <Pasta aba={`Pergunta ${etapa + 1} de ${PERGUNTAS.length}`} cor="roxo">
        <h1 ref={titulo} tabIndex={-1} className="titulo text-4xl outline-none sm:text-6xl">
          {pergunta.texto}
        </h1>
        <ul key={etapa} className="surgir mt-8 grid gap-3 sm:grid-cols-2">
          {pergunta.opcoes.map((o) => (
            <li key={o.valor}>
              <button
                type="button"
                onClick={() => {
                  medir("quiz-comecou");
                  if (etapa === PERGUNTAS.length - 1) medir("quiz-terminou");
                  setRespostas((r) => ({ ...r, [pergunta.campo]: o.valor }));
                }}
                className="h-full min-h-20 w-full rounded-2xl bg-white px-5 py-4 text-left text-[#2b0072] transition-colors hover:bg-verde hover:text-[#04150c]"
              >
                <span className="block text-xl font-bold">{o.nome}</span>
                {o.detalhe && <span className="mt-0.5 block">{o.detalhe}</span>}
              </button>
            </li>
          ))}
        </ul>
      </Pasta>
      {etapa === 0 ? (
        <Link href="/escolher" className="botao botao-linha mt-5">
          <FaArrowLeft aria-hidden="true" /> Outras formas de escolher
        </Link>
      ) : (
        <button type="button" onClick={voltar} className="botao botao-linha mt-5">
          <FaArrowLeft aria-hidden="true" /> Pergunta anterior
        </button>
      )}
    </div>
  );
}

function Resultado({ respostas, recomecar }: { respostas: Respostas; recomecar: () => void }) {
  const estado = useEstado();
  const [mostradas, setMostradas] = useState<string[]>([]);
  const [todas, setTodas] = useState(false);
  // Fixa o que já foi visto na abertura: marcar "Já vi" não troca as sugestões na tela.
  const [vistos, setVistos] = useState<string[] | null>(null);
  if (estado && vistos === null) {
    setVistos(estado.lista.filter((i) => i.situacao === "vi").map(refDe).slice(0, 120));
  }

  const minhas = todas ? [] : (estado?.plataformas ?? []);
  const url =
    estado && vistos
      ? `/api/sugestoes?${new URLSearchParams({
          ...respostas,
          plataformas: [...minhas].sort().join(","),
          pular: [...vistos, ...mostradas].slice(-200).join(","),
        })}`
      : null;
  const { consulta, repetir } = useApi<Sugestao[]>(url);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="titulo text-3xl sm:text-5xl">Para hoje, sugerimos</h1>
        <button type="button" onClick={recomecar} className="botao botao-linha">
          Mudar respostas
        </button>
      </div>

      {consulta.situacao === "carregando" && <Carregando texto="Procurando nos catálogos…" />}
      {consulta.situacao === "erro" && <FalhaDeConexao repetir={repetir} />}
      {consulta.situacao === "pronto" &&
        (consulta.dados.length === 0 ? (
          <Aviso titulo={mostradas.length ? "Essas eram todas as opções" : "Nada combinou com tudo isso"}>
            <p>
              {minhas.length > 0
                ? "Procuramos só nos streamings que você assina."
                : "Tente responder com mais tempo ou outro humor."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3 text-texto">
              {minhas.length > 0 && (
                <button type="button" onClick={() => setTodas(true)} className="botao botao-roxo">
                  Procurar em todos os streamings
                </button>
              )}
              <button type="button" onClick={recomecar} className="botao botao-linha">
                Mudar respostas
              </button>
            </div>
          </Aviso>
        ) : (
          <>
            <ol className="space-y-6">
              {consulta.dados.map((s, i) => (
                <li key={refDe(s.titulo)} className="surgir" style={{ animationDelay: `${i * 70}ms` }}>
                  <CartaoSugestao sugestao={s} />
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  setMostradas((m) => [...m, ...consulta.dados.map((s) => refDe(s.titulo))])
                }
                className="botao botao-roxo"
              >
                Quero outras sugestões
              </button>
              {estado?.plataformas.length === 0 && (
                <p className="text-suave">
                  <Link href="/meus-streamings" className="text-lilas underline">
                    Marque os streamings que você assina
                  </Link>{" "}
                  para ver só o que já pode assistir.
                </p>
              )}
            </div>
          </>
        ))}
    </div>
  );
}

function CartaoSugestao({ sugestao: { titulo: t, motivos } }: { sugestao: Sugestao }) {
  const fatos = [
    t.tipo === "filme" ? "Filme" : "Série",
    t.ano,
    t.duracao && duracao(t.duracao),
    t.nota > 0 && `nota ${nota(t.nota)}`,
  ].filter(Boolean);
  return (
    <article className="grid grid-cols-[6.5rem_1fr] gap-x-5 gap-y-5 rounded-3xl bg-painel p-4 sm:grid-cols-[11rem_1fr] sm:gap-x-8 sm:p-6">
      <div className="sm:row-span-2">
        <Poster titulo={t} sizes="(min-width: 40rem) 11rem, 6.5rem" prioridade />
      </div>
      <div>
        <h2 className="titulo text-3xl sm:text-4xl">
          <Link href={caminhoDe(t)} className="hover:underline">
            {t.nome}
          </Link>
        </h2>
        <p className="mt-2 text-suave">{fatos.join(" · ")}</p>
        <ul className="mt-4 space-y-1.5">
          {motivos.map((m) => (
            <li key={m} className="flex items-start gap-2.5">
              <FaCheck className="mt-1 size-4 shrink-0 text-verde" aria-hidden="true" />
              {m}
            </li>
          ))}
        </ul>
      </div>
      <div className="col-span-2 sm:col-span-1">
        <TextoRetratil assunto={`sinopse de ${t.nome}`} className="text-suave sm:line-clamp-3">
          {t.sinopse}
        </TextoRetratil>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2" aria-label="Onde assistir">
          {incluidas(t.disponibilidade).slice(0, 4).map((p) => (
            <li key={p.chave} className="flex items-center gap-2">
              <LogoPlataforma plataforma={p} className="size-8" />
              {p.nome}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <BotoesLista titulo={t} />
          <Link href={caminhoDe(t)} className="botao botao-linha">
            Ver detalhes
          </Link>
        </div>
      </div>
    </article>
  );
}
