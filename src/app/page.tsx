import Link from "next/link";
import { Suspense } from "react";
import { FaArrowRight } from "react-icons/fa6";
import { FileiraCarregando, Fileira } from "@/components/Cartao";
import { Catalogo } from "@/components/Catalogo";
import { NosMeusStreamings } from "@/components/NosMeusStreamings";
import { Pasta } from "@/components/Pasta";
import { HUMORES } from "@/lib/domain/sugestoes";
import { descobrir, emAlta } from "@/lib/tmdb/catalogo";

export default function Inicio() {
  return (
    <div className="miolo space-y-16 pt-8 sm:pt-12">
      {/* A pasta verde atrás da roxa, como no logotipo. */}
      <div className="relative">
        <div className="absolute inset-0 left-10 top-4 rounded-3xl bg-verde" aria-hidden="true" />
        <div className="relative pr-3 sm:pr-5">
          <Pasta aba="Me ajuda a escolher" cor="roxo" className="relative overflow-hidden sm:py-12">
            <svg viewBox="0 0 100 116" className="absolute -bottom-10 right-10 hidden h-[88%] text-[#4c00c9] lg:block" aria-hidden="true">
              <path fill="currentColor" d="M0 14v88c0 11 12 17 21 11l70-44c8-5 8-17 0-22L21 3C12-3 0 3 0 14Z" />
            </svg>
            <div className="relative">
            <h1 className="titulo max-w-3xl text-5xl sm:text-7xl lg:text-8xl">
              O que você quer sentir hoje?
            </h1>
            <p className="mt-5 max-w-xl text-lg">
              Escolha um humor e responda mais três perguntas. A gente mostra três opções e em qual
              streaming cada uma está.
            </p>
            <ul className="mt-8 flex flex-wrap gap-3">
              {Object.entries(HUMORES).map(([chave, { nome }]) => (
                <li key={chave}>
                  <Link
                    href={`/escolher?humor=${chave}`}
                    className="botao bg-white text-[#2b0072] hover:bg-verde hover:text-[#04150c]"
                  >
                    {nome}
                  </Link>
                </li>
              ))}
            </ul>
            </div>
          </Pasta>
        </div>
      </div>

      <NosMeusStreamings />

      <Suspense
        fallback={
          <div className="space-y-16">
            <FileiraCarregando />
            <FileiraCarregando />
          </div>
        }
      >
        <Catalogo conteudo={() => <Fileiras />} />
      </Suspense>
    </div>
  );
}

async function Fileiras() {
  const [alta, curtos, series] = await Promise.all([
    emAlta(),
    descobrir("filme", { duracaoMax: 100, notaMin: 7, ordem: "popularidade", votosMin: 500, soIncluidos: true }),
    descobrir("serie", { notaMin: 8, votosMin: 500, soIncluidos: true }),
  ]);
  return (
    <div className="space-y-16">
      <Fileira nome="Em alta nesta semana" titulos={alta} />
      <Fileira
        nome="Filmes bons de até 1h40"
        titulos={curtos.itens}
        extra={<VerTodos href="/buscar?tipo=filme&duracao=100&nota=7" />}
      />
      <Fileira
        nome="Séries com nota 8 ou mais"
        titulos={series.itens}
        extra={<VerTodos href="/buscar?tipo=serie&nota=8" />}
      />
    </div>
  );
}

const VerTodos = ({ href }: { href: string }) => (
  <Link href={href} className="flex shrink-0 items-center gap-2 font-medium text-lilas hover:underline">
    Ver mais <FaArrowRight className="size-3" aria-hidden="true" />
  </Link>
);
