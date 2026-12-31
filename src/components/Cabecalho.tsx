"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import {
  FaBookmark,
  FaHouse,
  FaMagnifyingGlass,
  FaTv,
  FaWandMagicSparkles,
} from "react-icons/fa6";
import { BarraComparacao } from "./BarraComparacao";
import { BotaoVoltar } from "./BotaoVoltar";
import { Marca } from "./Marca";

const LINKS = [
  { href: "/", nome: "Início", curto: "Início", Icone: FaHouse },
  { href: "/escolher", nome: "Me ajuda a escolher", curto: "Escolher", Icone: FaWandMagicSparkles },
  { href: "/buscar", nome: "Buscar", curto: "Buscar", Icone: FaMagnifyingGlass },
  { href: "/minha-lista", nome: "Minha lista", curto: "Minha lista", Icone: FaBookmark },
  { href: "/meus-streamings", nome: "Meus streamings", curto: "Streamings", Icone: FaTv },
  // No celular, fica em uma aba dentro de "Streamings".
  { href: "/vale-a-pena", nome: "Vale a pena assinar?" },
];

/** O questionário, a seleção e o grupo ficam dentro de "Escolher". */
const DE_ESCOLHER = /^\/(descobrir|grupo)(\/|$)/;
const marcar = (caminho: string | null, href: string) =>
  caminho === href
    ? "page"
    : href === "/escolher" && caminho && DE_ESCOLHER.test(caminho)
      ? "true"
      : undefined;
/** No celular, ordem dos aplicativos de streaming: início e busca primeiro. */
const NO_CELULAR = ["/", "/buscar", "/escolher", "/minha-lista", "/meus-streamings"].flatMap((href) => {
  const link = LINKS.find((l) => l.href === href);
  return link?.Icone ? [link] : [];
});

/** Nestas páginas a comparação já está à mão, e a barra cobriria os botões. */
const SEM_BARRA = /^\/(comparar|descobrir|grupo|filme|serie)(\/|$)/;

/** O endereço de páginas como /filme/1 só é conhecido na visita: até lá, nada fica marcado. */
export const Cabecalho = () => (
  <Suspense fallback={<Navegacao caminho={null} />}>
    <NavegacaoAtual />
  </Suspense>
);

const NavegacaoAtual = () => <Navegacao caminho={usePathname()} />;

function Navegacao({ caminho }: { caminho: string | null }) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-linha/60 bg-fundo/95">
        <div className="miolo flex h-14 items-center gap-1 lg:h-16 lg:justify-between lg:gap-6">
          {caminho && <BotaoVoltar caminho={caminho} />}
          <Link href="/" aria-label="Maratonaí, página inicial" className="rounded-lg">
            <Marca />
          </Link>
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex gap-1">
              {LINKS.map(({ href, nome }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={marcar(caminho, href)}
                    className="block rounded-lg px-3 py-2 font-medium text-suave hover:text-texto aria-[current]:bg-painel-2 aria-[current]:text-texto"
                  >
                    {nome}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-linha bg-fundo pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {NO_CELULAR.map(({ href, curto, Icone }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={
                  caminho === "/vale-a-pena" && href === "/meus-streamings"
                    ? "true"
                    : marcar(caminho, href)
                }
                className="flex h-16 flex-col items-center justify-center gap-1 whitespace-nowrap text-[0.6875rem] font-medium text-suave xs:text-xs aria-[current]:text-verde"
              >
                <Icone className="size-5" aria-hidden="true" />
                {curto}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {caminho && !SEM_BARRA.test(caminho) && <BarraComparacao />}
    </>
  );
}
