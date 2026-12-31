"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { FaChevronLeft, FaChevronRight, FaPause, FaPlay, FaStar } from "react-icons/fa6";
import type { CorPasta } from "@/lib/domain/cor";
import { nota } from "@/lib/domain/formato";
import { caminhoDe, type Plataforma, type Titulo } from "@/lib/domain/types";
import { GuardarNaLista } from "./AcoesTitulo";
import { Imagem } from "./Imagem";
import { LogoPlataforma } from "./LogoPlataforma";
import { RampaAba } from "./Pasta";

export interface Destaque {
  titulo: Pick<Titulo, "tipo" | "id" | "nome" | "ano" | "poster" | "fundo" | "sinopse" | "nota">;
  onde: Plataforma[];
  /** Cor predominante da imagem, ou null se não deu para descobrir. */
  cor: CorPasta | null;
}

const ROXO: CorPasta = { fundo: "#6100ff", texto: "#ffffff" };
const VERDE: CorPasta = { fundo: "#00ba61", texto: "#04150c" };

const INTERVALO = 7000;

const estiloDe = ({ fundo, texto }: CorPasta) =>
  ({ "--pasta": fundo, "--letra": texto }) as CSSProperties;

const SEM_MOVIMENTO = "(prefers-reduced-motion: reduce)";
const useMovimento = () =>
  useSyncExternalStore(
    (avisar) => {
      const consulta = matchMedia(SEM_MOVIMENTO);
      consulta.addEventListener("change", avisar);
      return () => consulta.removeEventListener("change", avisar);
    },
    () => !matchMedia(SEM_MOVIMENTO).matches,
    () => false,
  );

/**
 * Carrossel em forma de gaveta de arquivo: cada filme é uma pasta com aba,
 * na cor da própria imagem. A primeira pasta é o convite para o quiz.
 */
export function Fichario({ convite, destaques }: { convite: ReactNode; destaques: Destaque[] }) {
  const total = destaques.length + 1;
  const [ativa, setAtiva] = useState(0);
  const [todasAsImagens, setTodasAsImagens] = useState(false);
  const [tocando, setTocando] = useState(true);
  const [emUso, setEmUso] = useState(false);
  const movimento = useMovimento();
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const girando = movimento && tocando && !emUso && total > 1;

  const passar = (direcao: 1 | -1) => setAtiva((ativa + direcao + total) % total);

  /** Quem escolhe uma pasta quer ler: a troca automática para de vez. */
  function escolher(acao: () => void) {
    setTocando(false);
    acao();
  }

  useEffect(() => {
    if (!girando) return;
    const espera = setTimeout(() => passar(1), INTERVALO);
    return () => clearTimeout(espera);
  });

  /** Ao primeiro sinal de uso, adianta as imagens: a pasta escolhida já aparece completa. */
  const usar = () => {
    setEmUso(true);
    setTodasAsImagens(true);
  };

  function aoTeclar(e: KeyboardEvent) {
    const destino = {
      ArrowRight: (ativa + 1) % total,
      ArrowLeft: (ativa - 1 + total) % total,
      Home: 0,
      End: total - 1,
    }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    escolher(() => setAtiva(destino));
    abas.current[destino]?.focus();
  }

  const cores = [ROXO, ...destaques.map((d) => d.cor ?? VERDE)];
  const nomes = ["Escolher", ...destaques.map((d) => d.titulo.nome)];

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques"
      onPointerEnter={(e) => e.pointerType === "mouse" && usar()}
      onPointerLeave={() => setEmUso(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && usar()}
      onBlur={() => setEmUso(false)}
    >
      <div>
        <div role="tablist" aria-label="Pastas" className="fichario-abas" onKeyDown={aoTeclar}>
          {nomes.map((nome, i) => (
            <button
              key={i}
              ref={(el) => {
                abas.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`aba-${i}`}
              aria-label={nome}
              aria-selected={i === ativa}
              aria-controls={`pasta-${i}`}
              tabIndex={i === ativa ? 0 : -1}
              onClick={() => escolher(() => setAtiva(i))}
              className="fichario-aba"
              style={{ ...estiloDe(cores[i]), zIndex: i === ativa ? total : total - i - 1 }}
            >
              <span className="fichario-rotulo">{nome}</span>
              <RampaAba className="fichario-rampa" />
            </button>
          ))}
        </div>

        <div
          className="fichario-gaveta"
          // A cor da próxima pasta aparece atrás, como no logotipo.
          style={
            {
              "--atras": (cores[(ativa + 1) % total] === ROXO ? VERDE : cores[(ativa + 1) % total])
                .fundo,
            } as CSSProperties
          }
          onTouchStart={(e) => {
            setTodasAsImagens(true);
            toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            if (!toque.current || total === 1) return;
            const dx = e.changedTouches[0].clientX - toque.current.x;
            const dy = e.changedTouches[0].clientY - toque.current.y;
            toque.current = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) {
              escolher(() => passar(dx < 0 ? 1 : -1));
            }
          }}
        >
          {nomes.map((nome, i) => (
            <div
              key={i}
              role="tabpanel"
              id={`pasta-${i}`}
              aria-labelledby={`aba-${i}`}
              inert={i !== ativa}
              data-ativa={i === ativa}
              className="fichario-pasta"
              style={estiloDe(cores[i])}
            >
              {i === 0 ? (
                convite
              ) : (
                <Ficha
                  destaque={destaques[i - 1]}
                  comImagem={todasAsImagens || i === ativa || i === (ativa + 1) % total}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {total > 1 && (
        <div className="mt-1 flex items-center justify-end sm:mt-3 gap-2 pr-3 sm:pr-5">
          <Controle nome="Pasta anterior" aoClicar={() => escolher(() => passar(-1))}>
            <FaChevronLeft />
          </Controle>
          {movimento && (
            <Controle
              nome={tocando ? "Pausar a troca automática" : "Retomar a troca automática"}
              aoClicar={() => setTocando(!tocando)}
            >
              {tocando ? <FaPause /> : <FaPlay />}
            </Controle>
          )}
          <Controle nome="Próxima pasta" aoClicar={() => escolher(() => passar(1))}>
            <FaChevronRight />
          </Controle>
        </div>
      )}
    </section>
  );
}

const Controle = ({
  nome,
  aoClicar,
  children,
}: {
  nome: string;
  aoClicar: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={nome}
    onClick={aoClicar}
    className="grid size-11 place-items-center rounded-xl text-suave hover:bg-painel-2 hover:text-texto"
  >
    {children}
  </button>
);

function Ficha({
  destaque: { titulo: t, onde },
  comImagem,
}: {
  destaque: Destaque;
  comImagem: boolean;
}) {
  return (
    <div className="ficha">
      <div className="ficha-imagem">
        {comImagem && t.fundo && (
          <Imagem
            tipo="fundo"
            caminho={t.fundo}
            alt=""
            sizes="(min-width: 64rem) 50rem, 100vw"
            className="size-full object-cover"
          />
        )}
      </div>
      <div className="ficha-texto">
        <p className="flex flex-wrap items-center gap-x-2 font-semibold">
          Em alta: {t.tipo === "filme" ? "filme" : "série"}
          {t.ano ? ` de ${t.ano}` : ""}
          {t.nota > 0 && (
            <span className="flex items-center gap-1.5">
              <FaStar className="size-3.5" aria-hidden="true" />
              <span className="sr-only">Nota</span>
              {nota(t.nota)}
            </span>
          )}
        </p>
        <h2 className="titulo mt-2 line-clamp-3 pb-1 text-4xl max-sm:line-clamp-2 sm:text-6xl">{t.nome}</h2>
        {t.sinopse && <p className="mt-3 line-clamp-3 max-w-lg max-sm:hidden">{t.sinopse}</p>}
        {onde.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 sm:mt-5" aria-label="Onde assistir">
            {onde.map((p) => (
              <li key={p.chave} className="flex items-center gap-2 font-semibold">
                <LogoPlataforma plataforma={p} className="size-8" />
                {p.nome}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-6">
        <Link href={caminhoDe(t)} className="botao ficha-botao">
          {onde.length > 0 ? "Ver onde assistir" : "Ver detalhes"}
          <span className="sr-only"> {t.nome}</span>
        </Link>
        <GuardarNaLista titulo={t} />
        </div>
      </div>
    </div>
  );
}
