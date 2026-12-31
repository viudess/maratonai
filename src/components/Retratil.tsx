"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { FaChevronDown } from "react-icons/fa6";

/** Ao recolher, volta ao começo do trecho, para a pessoa não se perder mais abaixo na página. */
function useAbrir(alvo: RefObject<HTMLElement | null>) {
  const [aberto, setAberto] = useState(false);
  const alternar = () => {
    if (aberto) alvo.current?.scrollIntoView({ block: "nearest" });
    setAberto(!aberto);
  };
  return [aberto, alternar] as const;
}

function BotaoMais({
  aberto,
  alternar,
  controla,
  quantos,
  assunto,
  sobreCor,
}: {
  aberto: boolean;
  alternar: () => void;
  controla: string;
  quantos?: number;
  assunto: string;
  sobreCor?: boolean;
}) {
  return (
    <button
      type="button"
      aria-expanded={aberto}
      aria-controls={controla}
      onClick={alternar}
      className={`flex min-h-11 items-center gap-2 font-semibold hover:underline sm:hidden ${sobreCor ? "" : "text-lilas"}`}
    >
      {aberto ? "Mostrar menos" : `Mostrar mais${quantos ? ` ${quantos}` : ""}`}
      <span className="sr-only">({assunto})</span>
      <FaChevronDown className={`size-3.5 ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
    </button>
  );
}

/** No celular, mostra duas linhas e um botão para abrir o resto. */
export function TextoRetratil({
  children,
  assunto,
  className = "",
  sobreCor,
}: {
  children: ReactNode;
  /** O que o texto é, para quem usa leitor de tela. */
  assunto: string;
  className?: string;
  /** Em fundo colorido, o botão usa a cor do texto. */
  sobreCor?: boolean;
}) {
  const id = useId();
  const paragrafo = useRef<HTMLParagraphElement>(null);
  const [aberto, alternar] = useAbrir(paragrafo);
  const [sobra, setSobra] = useState(false);

  // O botão só aparece quando há mesmo algo escondido, o que muda com a largura da tela.
  useEffect(() => {
    const el = paragrafo.current;
    if (!el || aberto) return;
    const observador = new ResizeObserver(() => setSobra(el.scrollHeight > el.clientHeight + 1));
    observador.observe(el);
    return () => observador.disconnect();
  }, [aberto, children]);

  return (
    <div>
      <p
        ref={paragrafo}
        id={id}
        className={`max-w-prose ${className} ${aberto ? "" : "max-sm:line-clamp-2"}`}
      >
        {children}
      </p>
      {sobra && <BotaoMais {...{ aberto, alternar, assunto, sobreCor }} controla={id} />}
    </div>
  );
}

const LIMITE = 4;

/** No celular, mostra os quatro primeiros itens e um botão para abrir o resto. */
export function ListaRetratil({
  total,
  assunto,
  className = "",
  children,
}: {
  total: number;
  assunto: string;
  className?: string;
  /** Os itens, como `<li>`. */
  children: ReactNode;
}) {
  const id = useId();
  const lista = useRef<HTMLUListElement>(null);
  const [aberto, alternar] = useAbrir(lista);
  return (
    <>
      <ul
        ref={lista}
        id={id}
        className={`${className} ${aberto ? "" : "max-sm:[&>:nth-child(n+5)]:hidden"}`}
      >
        {children}
      </ul>
      {total > LIMITE && (
        <BotaoMais {...{ aberto, alternar, assunto }} controla={id} quantos={total - LIMITE} />
      )}
    </>
  );
}
