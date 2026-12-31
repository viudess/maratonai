"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { refDe, type Titulo } from "@/lib/domain/types";
import { Cartao } from "./Cartao";

/** Lista horizontal dividida em páginas: cada avanço troca todos os cartões à vista. */
export function Fileira({
  nome,
  titulos,
  extra,
  motivos,
  motivoGeral,
}: {
  nome: string;
  titulos: Titulo[];
  extra?: ReactNode;
  /** Por que cada título está aqui, pela referência dele. */
  motivos?: Record<string, string>;
  /** No celular, substitui os motivos: os cartões são estreitos demais para eles. */
  motivoGeral?: string;
}) {
  const lista = useRef<HTMLUListElement>(null);
  const [{ pagina, paginas }, setPosicao] = useState({ pagina: 0, paginas: 1 });

  // A posição real da rolagem manda: vale para setas, toque, teclado e mudança de tamanho.
  useEffect(() => {
    const el = lista.current;
    if (!el) return;
    const medir = () => {
      const passo = passoDe(el);
      const maximo = el.scrollWidth - el.clientWidth;
      const paginas = Math.max(1, Math.ceil((el.scrollWidth - 1) / passo));
      // A última página encosta no fim da lista, mesmo que não esteja completa.
      const pagina =
        maximo > 0 && el.scrollLeft >= maximo - 2
          ? paginas - 1
          : Math.min(Math.round(el.scrollLeft / passo), paginas - 1);
      setPosicao((p) => (p.pagina === pagina && p.paginas === paginas ? p : { pagina, paginas }));
    };
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => {
      el.removeEventListener("scroll", medir);
      observador.disconnect();
    };
  }, [titulos.length]);

  if (titulos.length === 0) return null;

  const irPara = (destino: number) => {
    const el = lista.current;
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollTo({ left: destino * passoDe(el), behavior: suave ? "smooth" : "auto" });
  };

  return (
    <section aria-label={nome}>
      <div className={`flex items-end justify-between gap-4 sm:mb-4 ${motivoGeral ? "mb-1" : "mb-3"}`}>
        <h2 className="titulo text-2xl sm:text-3xl">{nome}</h2>
        <div className="flex shrink-0 items-center gap-5">
          {extra}
          {paginas > 1 && (
            <div
              className="hidden gap-1 sm:flex"
              role="img"
              aria-label={`Página ${pagina + 1} de ${paginas}`}
            >
              {Array.from({ length: paginas }, (_, i) => (
                <span
                  key={i}
                  className={`h-1 w-5 rounded-full ${i === pagina ? "bg-verde" : "bg-linha"}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      {motivoGeral && <p className="mb-3 text-sm text-lilas sm:hidden">{motivoGeral}</p>}
      <div className="relative">
        <ul ref={lista} className="fileira">
          {titulos.map((t) => (
            <li key={refDe(t)}>
              <Cartao titulo={t} compacto motivo={motivos?.[refDe(t)]} />
            </li>
          ))}
        </ul>
        <Seta
          lado="esquerda"
          nome={`Voltar em ${nome}`}
          ativa={pagina > 0}
          aoClicar={() => irPara(pagina - 1)}
        />
        <Seta
          lado="direita"
          nome={`Avançar em ${nome}`}
          ativa={pagina < paginas - 1}
          aoClicar={() => irPara(pagina + 1)}
        />
      </div>
    </section>
  );
}

/** Largura de uma página: tantos cartões inteiros, sem contar o que aparece na beirada. */
function passoDe(el: HTMLElement) {
  const estilo = getComputedStyle(el);
  const cartao = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth;
  return Number(estilo.getPropertyValue("--por-pagina")) * (cartao + (parseFloat(estilo.columnGap) || 0));
}

function Seta({
  lado,
  nome,
  ativa,
  aoClicar,
}: {
  lado: "esquerda" | "direita";
  nome: string;
  ativa: boolean;
  aoClicar: () => void;
}) {
  const Icone = lado === "esquerda" ? FaChevronLeft : FaChevronRight;
  return (
    <button
      type="button"
      aria-label={nome}
      // Continua focável no fim da lista, para o teclado não perder o lugar.
      aria-disabled={!ativa}
      onClick={() => ativa && aoClicar()}
      className={`fileira-seta ${lado === "esquerda" ? "-left-3 xl:-left-6" : "-right-3 xl:-right-6"}`}
    >
      <Icone aria-hidden="true" />
    </button>
  );
}
