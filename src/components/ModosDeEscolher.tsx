import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import type { IconType } from "react-icons";
import { FaArrowRight, FaLayerGroup, FaListCheck, FaUserGroup } from "react-icons/fa6";
import { bancoConfigurado } from "@/lib/banco";
import { RampaAba } from "./Pasta";

export function ModosDeEscolher() {
  return (
    <>
      <h1 className="titulo mb-6 text-4xl sm:mb-8 sm:text-6xl">Como você quer escolher?</h1>
      <ul className="grid gap-4 lg:auto-cols-fr lg:grid-flow-col">
        <Modo
          href="/escolher?modo=questionario"
          nome="Questionário"
          Icone={FaListCheck}
          aba="bg-roxo text-white"
          rampa="text-roxo"
        >
          Responda quatro perguntas e receba três sugestões, com o motivo de cada uma.
        </Modo>
        <Modo
          href="/descobrir"
          nome="Seleção"
          Icone={FaLayerGroup}
          aba="bg-verde text-[#04150c]"
          rampa="text-verde"
        >
          Passe os títulos um a um e arraste: para a direita guarda, para a esquerda recusa.
        </Modo>
        <Suspense>
          <ModoGrupo />
        </Suspense>
      </ul>
    </>
  );
}

/** Só existe quando há um banco para juntar os votos. */
async function ModoGrupo() {
  await connection();
  if (!bancoConfigurado()) return null;
  return (
    <Modo
      href="/grupo"
      nome="Em grupo"
      Icone={FaUserGroup}
      aba="bg-painel-2 text-texto"
      rampa="text-painel-2"
    >
      Mande um link, cada pessoa vota nos mesmos títulos e o site mostra o que deu match.
    </Modo>
  );
}

function Modo({
  href,
  nome,
  Icone,
  aba,
  rampa,
  children,
}: {
  href: string;
  nome: string;
  Icone: IconType;
  aba: string;
  rampa: string;
  children: ReactNode;
}) {
  return (
    <li>
      <Link href={href} className="group flex h-full flex-col rounded-3xl" aria-label={nome}>
        <span className="flex h-11 shrink-0" aria-hidden="true">
          <span className={`flex w-20 items-end rounded-tl-3xl pl-5 sm:w-24 sm:pl-7 ${aba}`}>
            <Icone className="size-7 sm:size-8" />
          </span>
          <RampaAba className={`-ml-px h-11 w-12 shrink-0 ${rampa}`} />
        </span>
        <span
          className={`-mt-px flex flex-1 items-center gap-5 rounded-3xl rounded-tl-none px-5 pt-4 pb-5 sm:p-7 lg:flex-col lg:items-start ${aba}`}
        >
          <span className="flex-1">
            <span className="titulo block text-3xl group-hover:underline sm:text-4xl">{nome}</span>
            <span className="mt-1.5 block sm:text-lg">{children}</span>
          </span>
          <FaArrowRight className="size-5 shrink-0" aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}
