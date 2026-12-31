import Link from "next/link";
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
  /** Em telas estreitas, esconde o ano para caber em três colunas. */
  compacto?: boolean;
  motivo?: string;
};

export function Cartao({ titulo, prioridade, compacto, motivo }: Props) {
  return (
    <Link href={caminhoDe(titulo)} className="group block rounded-2xl focus-visible:outline-none">
      {/* A borda fica por cima do pôster: por fora, a rolagem das listas a cortaria. */}
      <div className="relative after:absolute after:inset-0 after:rounded-2xl after:ring-verde after:transition-shadow after:ring-inset group-hover:after:ring-4 group-focus-visible:after:ring-4">
        <Poster titulo={titulo} sizes="(min-width: 64rem) 12rem, 40vw" prioridade={prioridade} />
      </div>
      <h3 className={`mt-2 line-clamp-2 font-semibold leading-snug sm:mt-2.5 ${compacto ? "max-sm:block max-sm:truncate max-sm:text-sm" : ""}`}>{titulo.nome}</h3>
      <p className="mt-0.5 flex items-center justify-between text-xs text-suave sm:text-sm">
        <span>
          {titulo.tipo === "filme" ? "Filme" : "Série"}
          {titulo.ano && <span className={compacto ? "max-sm:hidden" : ""}>, {titulo.ano}</span>}
        </span>
        {titulo.nota ? (
          <span className="flex items-center gap-1" aria-label={`Nota ${nota(titulo.nota)}`}>
            <FaStar className="size-3 text-verde" aria-hidden="true" />
            {nota(titulo.nota)}
          </span>
        ) : null}
      </p>
      {motivo && <p className="mt-1 line-clamp-4 text-sm text-lilas max-sm:hidden">{motivo}</p>}
    </Link>
  );
}

export function Grade({ titulos }: { titulos: Titulo[] }) {
  return (
    <ul className="grid grid-cols-3 gap-x-2.5 gap-y-5 sm:gap-x-4 sm:gap-y-7 md:grid-cols-4 lg:grid-cols-6">
      {titulos.map((t, i) => (
        <li key={refDe(t)}>
          <Cartao titulo={t} prioridade={i < 6} compacto />
        </li>
      ))}
    </ul>
  );
}

export function FileiraCarregando() {
  return (
    <div aria-hidden="true">
      <div className="mb-5 h-8 w-56 rounded-lg bg-painel" />
      <div className="fileira">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-2/3 rounded-2xl bg-painel" />
        ))}
      </div>
    </div>
  );
}
