import Link from "next/link";
import type { ReactNode } from "react";
import { FaStar } from "react-icons/fa6";
import { nota } from "@/lib/domain/formato";
import { caminhoDe, refDe, type Titulo } from "@/lib/domain/types";
import { Imagem } from "./Imagem";

export function Poster({
  titulo,
  sizes,
  prioridade,
}: {
  titulo: Pick<Titulo, "nome" | "poster">;
  sizes: string;
  prioridade?: boolean;
}) {
  return (
    <div className="aspect-2/3 overflow-hidden rounded-2xl bg-painel-2">
      {titulo.poster ? (
        <Imagem
          tipo="poster"
          caminho={titulo.poster}
          alt=""
          sizes={sizes}
          prioridade={prioridade}
          className="size-full object-cover"
        />
      ) : (
        <div className="titulo flex size-full items-center justify-center p-3 text-center text-lg text-suave">
          {titulo.nome}
        </div>
      )}
    </div>
  );
}

type Props = {
  titulo: Pick<Titulo, "tipo" | "id" | "nome" | "ano" | "poster"> & { nota?: number };
  prioridade?: boolean;
};

export function Cartao({ titulo, prioridade }: Props) {
  return (
    <Link href={caminhoDe(titulo)} className="group block rounded-2xl">
      <div className="rounded-2xl ring-verde transition-shadow group-hover:ring-4">
        <Poster titulo={titulo} sizes="(min-width: 64rem) 12rem, 40vw" prioridade={prioridade} />
      </div>
      <h3 className="mt-2.5 line-clamp-2 font-semibold leading-snug">{titulo.nome}</h3>
      <p className="mt-0.5 flex items-center gap-1.5 text-sm text-suave">
        {titulo.tipo === "filme" ? "Filme" : "Série"}
        {titulo.ano ? `, ${titulo.ano}` : ""}
        {titulo.nota ? (
          <span className="ml-auto flex items-center gap-1" aria-label={`Nota ${nota(titulo.nota)}`}>
            <FaStar className="size-3 text-verde" aria-hidden="true" />
            {nota(titulo.nota)}
          </span>
        ) : null}
      </p>
    </Link>
  );
}

export function Grade({ titulos }: { titulos: Titulo[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-7 xs:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {titulos.map((t, i) => (
        <li key={refDe(t)}>
          <Cartao titulo={t} prioridade={i < 6} />
        </li>
      ))}
    </ul>
  );
}

export function Fileira({ nome, titulos, extra }: { nome: string; titulos: Titulo[]; extra?: ReactNode }) {
  if (titulos.length === 0) return null;
  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="titulo text-3xl">{nome}</h2>
        {extra}
      </div>
      {/* A folga evita que o destaque do cartão seja cortado pela rolagem. */}
      <ul className="trilho -mx-4 gap-4 px-4 pb-4 pt-1.5">
        {titulos.map((t) => (
          <li key={refDe(t)} className="w-36 shrink-0 snap-start scroll-ml-4 sm:w-44">
            <Cartao titulo={t} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FileiraCarregando() {
  return (
    <div aria-hidden="true">
      <div className="mb-5 h-8 w-56 rounded-lg bg-painel" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="aspect-2/3 w-36 shrink-0 rounded-2xl bg-painel sm:w-44" />
        ))}
      </div>
    </div>
  );
}
