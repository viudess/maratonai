import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Aviso, Carregando } from "@/components/Aviso";
import { CriarGrupo } from "@/components/CriarGrupo";
import { Pasta } from "@/components/Pasta";
import { bancoConfigurado } from "@/lib/banco";

export const metadata: Metadata = {
  title: "Escolher em grupo",
  description:
    "Mande um link, cada pessoa arrasta as mesmas cartas e o site mostra o filme de que todo mundo gostou.",
};

export default function PaginaGrupo() {
  return (
    <div className="miolo pt-5 lg:pt-10">
      <Suspense fallback={<Carregando texto="Carregando…" />}>
        <Conteudo />
      </Suspense>
    </div>
  );
}

async function Conteudo() {
  await connection();
  if (!bancoConfigurado()) {
    return (
      <Aviso titulo="O modo em grupo ainda não está ligado">
        <p>Falta conectar o banco de dados. O passo a passo está no README do projeto.</p>
      </Aviso>
    );
  }
  return (
    <div className="mx-auto max-w-2xl">
      <Pasta aba="Escolher em grupo" cor="roxo">
        <h1 className="titulo text-4xl sm:text-6xl">Um filme de que todo mundo goste</h1>
        <p className="mb-7 mt-4 text-lg">
          Crie o grupo e mande o link. Cada pessoa arrasta as mesmas cartas no próprio celular. Quando
          todos gostam do mesmo título, dá match.
        </p>
        <CriarGrupo />
      </Pasta>
    </div>
  );
}
