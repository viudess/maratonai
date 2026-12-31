"use client";

import Link from "next/link";
import {
  useLayoutEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import type { IconType } from "react-icons";
import { FaArrowRotateLeft, FaBookmark, FaStar, FaXmark } from "react-icons/fa6";
import { duracao, nota } from "@/lib/domain/formato";
import { minhasPrimeiro } from "@/lib/domain/plataformas";
import { caminhoDe, refDe, type Carta } from "@/lib/domain/types";
import type { Voto } from "@/lib/store/estado";
import { useEstado } from "@/lib/store/usar-estado";
import { Imagem } from "./Imagem";
import { LogoPlataforma } from "./LogoPlataforma";
import { RampaAba } from "./Pasta";

const LIMITE = 90;

interface Props {
  /** As cartas que faltam. A primeira é a que está na mesa. */
  cartas: Carta[];
  /** Devolve false quando a decisão não pode ser aceita, e a carta volta ao lugar. */
  decidir: (carta: Carta, voto: Voto) => boolean;
  /** Ausente quando não há o que desfazer. */
  desfazer?: () => void;
  nomes: Record<Voto, string>;
  IconeSuper: IconType;
  /** Mostrado quando as cartas acabam. */
  vazio: ReactNode;
}

interface Saida {
  carta: Carta;
  voto: Voto;
  x: number;
  y: number;
}

const votoDe = (x: number, y: number): Voto | null => {
  if (y < -LIMITE && -y > Math.abs(x)) return "super";
  if (Math.abs(x) < LIMITE) return null;
  return x > 0 ? "sim" : "nao";
};

export function Baralho({ cartas, decidir, desfazer, nomes, IconeSuper, vazio }: Props) {
  const inicio = useRef<{ x: number; y: number; id: number } | null>(null);
  const [arraste, setArraste] = useState<{ x: number; y: number } | null>(null);
  const [saida, setSaida] = useState<Saida | null>(null);
  const [aviso, setAviso] = useState("");
  const atual = cartas[0];

  function escolher(voto: Voto) {
    if (!atual) return;
    const { x, y } = arraste ?? { x: 0, y: 0 };
    setArraste(null);
    inicio.current = null;
    if (!decidir(atual, voto)) return;
    setSaida({ carta: atual, voto, x, y });
    setAviso(`${atual.nome}: ${nomes[voto]}. ${cartas[1] ? `Agora, ${cartas[1].nome}.` : ""}`);
  }

  const aoTeclar = useEffectEvent((e: KeyboardEvent) => {
    const alvo = e.target as HTMLElement;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
    if (alvo.closest("input, select, textarea, dialog, [data-rolagem]")) return;
    const voto = ({ ArrowLeft: "nao", ArrowRight: "sim", ArrowUp: "super" } as const)[e.key];
    if (!voto || !atual) return;
    e.preventDefault();
    escolher(voto);
  });
  // Antes de a carta aparecer na tela, para nenhuma tecla se perder.
  useLayoutEffect(() => {
    const ouvir = (e: KeyboardEvent) => aoTeclar(e);
    window.addEventListener("keydown", ouvir);
    return () => window.removeEventListener("keydown", ouvir);
  }, []);

  function mover(e: PointerEvent<HTMLDivElement>) {
    const de = inicio.current;
    if (!de || de.id !== e.pointerId) return;
    const x = e.clientX - de.x;
    const y = e.clientY - de.y;
    if (!arraste) {
      if (Math.hypot(x, y) < 8) return;
      // Só agora: capturar no primeiro toque engoliria o clique nos links.
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setArraste({ x, y });
  }

  function soltar(e: PointerEvent<HTMLDivElement>) {
    if (inicio.current?.id !== e.pointerId) return;
    inicio.current = null;
    const voto = arraste && votoDe(arraste.x, arraste.y);
    if (voto) escolher(voto);
    else setArraste(null);
  }

  function cancelar() {
    inicio.current = null;
    setArraste(null);
  }

  if (!atual) {
    return (
      <>
        {vazio}
        {desfazer && <BotaoDesfazer desfazer={desfazer} />}
      </>
    );
  }

  const intencao = arraste && votoDe(arraste.x, arraste.y);
  return (
    <div>
      <p role="status" className="sr-only">
        {aviso}
      </p>
      <div className="baralho">
        {cartas.slice(0, 2).map((carta, i) => (
          <div
            key={refDe(carta)}
            className="carta"
            inert={i > 0}
            data-solta={i === 0 && arraste ? "" : undefined}
            style={{
              ...coresDe(carta),
              zIndex: 2 - i,
              transform:
                i === 0
                  ? arraste
                    ? `translate(${arraste.x}px, ${arraste.y}px) rotate(${arraste.x / 28}deg)`
                    : undefined
                  : "scale(0.96) translateY(1.1rem)",
            }}
            {...(i === 0 && {
              onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
                if (e.button !== 0) return;
                inicio.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
              },
              onPointerMove: mover,
              onPointerUp: soltar,
              onPointerCancel: cancelar,
            })}
          >
            <Conteudo carta={carta} />
            {i === 0 && intencao && <Selo voto={intencao} nomes={nomes} />}
          </div>
        ))}
        {saida && (
          <div
            key={`saida-${refDe(saida.carta)}`}
            className="carta carta-saindo"
            inert
            data-voto={saida.voto}
            style={
              {
                ...coresDe(saida.carta),
                "--x": `${saida.x}px`,
                "--y": `${saida.y}px`,
              } as CSSProperties
            }
            onAnimationEnd={() => setSaida(null)}
          >
            <Conteudo carta={saida.carta} />
            <Selo voto={saida.voto} nomes={nomes} />
          </div>
        )}
      </div>

      <div className="mx-auto mt-5 grid max-w-xl sm:mt-7 grid-cols-3 gap-2 sm:gap-3">
        <button type="button" onClick={() => escolher("nao")} className="botao botao-linha min-h-14 px-2 max-sm:flex-col max-sm:gap-1 max-sm:text-sm">
          <FaXmark aria-hidden="true" /> {nomes.nao}
        </button>
        <button
          type="button"
          onClick={() => escolher("super")}
          className="botao botao-roxo min-h-14 px-2 max-sm:flex-col max-sm:gap-1 max-sm:text-sm"
        >
          <IconeSuper aria-hidden="true" /> {nomes.super}
        </button>
        <button
          type="button"
          onClick={() => escolher("sim")}
          className="botao min-h-14 bg-verde px-2 max-sm:flex-col max-sm:gap-1 max-sm:text-sm text-[#04150c] hover:bg-white"
        >
          <FaBookmark aria-hidden="true" /> {nomes.sim}
        </button>
      </div>
      <div className="mt-2 flex min-h-11 items-center justify-center gap-4 text-sm text-suave">
        {desfazer && <BotaoDesfazer desfazer={desfazer} />}
        <p className="hidden lg:block">No teclado: setas para a esquerda, para cima e para a direita.</p>
      </div>
    </div>
  );
}

const BotaoDesfazer = ({ desfazer }: { desfazer: () => void }) => (
  <button
    type="button"
    onClick={desfazer}
    className="flex min-h-11 items-center gap-2 font-medium text-lilas hover:underline"
  >
    <FaArrowRotateLeft aria-hidden="true" /> Desfazer a última
  </button>
);

const coresDe = ({ cor }: Carta) =>
  ({
    "--pasta": cor?.fundo ?? "var(--color-painel-2)",
    "--letra": cor?.texto ?? "var(--color-texto)",
  }) as CSSProperties;

const Selo = ({ voto, nomes }: { voto: Voto; nomes: Record<Voto, string> }) => (
  <span aria-hidden="true" data-voto={voto} className="carta-selo titulo">
    {nomes[voto]}
  </span>
);

function Conteudo({ carta: c }: { carta: Carta }) {
  const minhas = useEstado()?.plataformas ?? [];
  const imagem = c.fundo ?? c.poster;
  const fatos = [
    c.duracao && (c.tipo === "filme" ? duracao(c.duracao) : `episódios de ${duracao(c.duracao)}`),
    c.generos.slice(0, 3).join(", "),
  ].filter(Boolean);
  return (
    <article className="flex h-full flex-col" aria-label={c.nome}>
      <div className="flex h-10 shrink-0">
        <p className="flex items-center rounded-tl-3xl bg-(--pasta) pl-5 pr-1 font-bold">
          {c.tipo === "filme" ? "Filme" : "Série"}
          {c.ano && ` de ${c.ano}`}
        </p>
        <RampaAba className="-ml-px h-10 w-11 shrink-0 text-(--pasta)" />
      </div>
      <div className="carta-corpo">
        <div className="carta-imagem">
          {imagem && (
            <Imagem
              tipo={c.fundo ? "fundo" : "poster"}
              caminho={imagem}
              alt=""
              sizes="(min-width: 64rem) 34rem, 100vw"
              prioridade
              className="size-full object-cover"
            />
          )}
        </div>
        <div className="carta-texto">
          <h2 className="titulo text-3xl sm:text-4xl lg:text-5xl">{c.nome}</h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 text-sm font-semibold sm:text-base">
            {c.nota > 0 && (
              <span className="flex items-center gap-1.5" aria-label={`Nota ${nota(c.nota)}`}>
                <FaStar className="size-3.5" aria-hidden="true" /> {nota(c.nota)}
              </span>
            )}
            <span>{fatos.join(" · ")}</span>
          </p>
          <div data-rolagem tabIndex={0} role="group" aria-label="Sinopse" className="carta-sinopse">
            {c.sinopse}
          </div>
          <ul className="carta-onde mt-3 flex flex-wrap gap-x-2.5 gap-y-2 text-sm sm:gap-x-4 font-semibold" aria-label="Onde assistir">
            {minhasPrimeiro(c.onde, minhas).slice(0, 3).map((p, i) => (
              <li key={p.chave} className="flex items-center gap-2">
                <LogoPlataforma plataforma={p} className="size-7" />
                {/* No celular, só o primeiro leva o nome: sobra espaço para a sinopse. */}
                <span className={i > 0 ? "max-sm:sr-only" : ""}>
                  {p.nome}
                  {minhas.includes(p.chave) && " (você assina)"}
                </span>
              </li>
            ))}
            {c.onde.length > 3 && <li className="self-center">e mais {c.onde.length - 3}</li>}
            {c.onde.length === 0 && <li>Ainda em nenhum streaming</li>}
          </ul>
          <Link
            href={caminhoDe(c)}
            draggable={false}
            className="mt-1 flex min-h-11 w-fit items-center font-semibold underline underline-offset-4"
          >
            Ver trailer, elenco e detalhes
          </Link>
        </div>
      </div>
    </article>
  );
}
