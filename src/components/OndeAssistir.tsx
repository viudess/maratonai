"use client";

import { FaChevronDown } from "react-icons/fa6";
import { incluidas } from "@/lib/domain/plataformas";
import type { Disponibilidade, Plataforma } from "@/lib/domain/types";
import { medir } from "@/lib/medir";
import { useEstado } from "@/lib/store/usar-estado";
import { Aviso } from "./Aviso";
import { LogoPlataforma } from "./LogoPlataforma";
import { MedirOnde } from "./Medir";
import { Pasta } from "./Pasta";
import { ListaRetratil } from "./Retratil";

const GRUPOS = [
  { chave: "streaming", nome: "Na assinatura" },
  { chave: "gratis", nome: "Grátis" },
  { chave: "aluguel", nome: "Para alugar" },
  { chave: "compra", nome: "Para comprar" },
] as const;

export function OndeAssistir({ onde }: { onde: Disponibilidade }) {
  const minhas = useEstado()?.plataformas ?? [];
  const grupos = GRUPOS.filter((g) => onde[g.chave].length > 0);

  return (
    <div id="onde">
    <Pasta aba="Onde assistir no Brasil" cor="verde">
      <MedirOnde />
      {grupos.length === 0 ? (
        <Aviso titulo="Ainda não está em nenhum streaming no Brasil">
          <p>Guarde em “Quero ver” e volte depois: os catálogos mudam toda semana.</p>
        </Aviso>
      ) : (
        <>
          <div className="grid gap-x-10 gap-y-7 md:grid-cols-2">
            {grupos.map((g) => (
              <div key={g.chave}>
                <h3 className="mb-3 font-bold">{g.nome}</h3>
                <ListaRetratil total={onde[g.chave].length} assunto={g.nome.toLowerCase()} className="flex flex-wrap gap-2.5">
                  {minhasPrimeiro(onde[g.chave], minhas).map((p) => (
                    <Item key={p.chave} plataforma={p} minha={g.chave === "streaming" && minhas.includes(p.chave)} />
                  ))}
                </ListaRetratil>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            {onde.link && (
              <a href={onde.link} className="botao botao-roxo" target="_blank" rel="noreferrer" onClick={() => medir("abriu-links")}>
                Ver links para assistir
              </a>
            )}
            <p className="text-sm text-suave">
              Os links abrem na página do TMDB. Disponibilidade por JustWatch.
            </p>
          </div>
        </>
      )}
    </Pasta>
    </div>
  );
}

/** No celular, a resposta principal logo abaixo do nome; tocar leva à lista completa. */
export function OndeResumo({ onde }: { onde: Disponibilidade }) {
  const minhas = useEstado()?.plataformas ?? [];
  const incluidos = minhasPrimeiro(incluidas(onde), minhas);
  const [primeira] = incluidos;
  const pago = onde.aluguel.length + onde.compra.length > 0;
  return (
    <a href="#onde" className="flex min-h-14 items-center gap-3 rounded-2xl bg-roxo p-2.5 text-white">
      {primeira ? (
        <>
          <span className="flex shrink-0 -space-x-3">
            {incluidos.slice(0, 3).map((p) => (
              <LogoPlataforma key={p.chave} plataforma={p} className="size-10 ring-2 ring-roxo" />
            ))}
          </span>
          <span className="flex-1 leading-tight">
            <span className="block text-sm">
              {minhas.includes(primeira.chave) ? "Você já assina" : "Disponível em"}
            </span>
            <strong>
              {primeira.nome}
              {incluidos.length > 1 && ` e mais ${incluidos.length - 1}`}
            </strong>
          </span>
        </>
      ) : (
        <strong className="flex-1 pl-2">
          {pago ? "Só para alugar ou comprar" : "Ainda em nenhum streaming"}
        </strong>
      )}
      <FaChevronDown className="mr-2 shrink-0" aria-hidden="true" />
    </a>
  );
}

/** O que a pessoa já assina nunca pode ficar escondido no celular. */
const minhasPrimeiro = (plataformas: Plataforma[], minhas: string[]) => [
  ...plataformas.filter((p) => minhas.includes(p.chave)),
  ...plataformas.filter((p) => !minhas.includes(p.chave)),
];

function Item({ plataforma, minha }: { plataforma: Plataforma; minha: boolean }) {
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl border-2 p-1.5 pr-4 ${minha ? "border-verde" : "border-transparent bg-painel-2"}`}
    >
      <LogoPlataforma plataforma={plataforma} />
      <span className="leading-tight">
        <span className="font-semibold">{plataforma.nome}</span>
        {minha && <span className="block text-sm text-verde">Você já assina</span>}
      </span>
    </li>
  );
}
