import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando } from "@/components/Aviso";
import { ModosDeEscolher } from "@/components/ModosDeEscolher";
import { Quiz } from "@/components/Quiz";

export const metadata: Metadata = {
  title: "Me ajuda a escolher",
  description: 
    "Escolha o que assistir do seu jeito: por um questionário, passando os títulos um a um ou em grupo.",
};

export default function PaginaEscolher({ searchParams }: PageProps<"/escolher">) {
  return (
    <div className="miolo pt-5 lg:pt-10">
      <Suspense fallback={<Carregando texto="Carregando…" />}>
        {/* Quem já escolheu um humor no início vai direto para as perguntas. */}
        {searchParams.then(({ humor, modo }) =>
          humor || modo === "questionario" ? <Quiz /> : <ModosDeEscolher />,
        )}
      </Suspense>
    </div>
  );
}
