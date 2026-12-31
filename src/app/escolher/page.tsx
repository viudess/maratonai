import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando } from "@/components/Aviso";
import { Quiz } from "@/components/Quiz";

export const metadata: Metadata = {
  title: "Me ajuda a escolher",
  description: "Responda quatro perguntas e receba três sugestões de filmes ou séries, com o streaming de cada uma.",
};

export default function PaginaEscolher() {
  return (
    <div className="miolo pt-10">
      <Suspense fallback={<Carregando texto="Carregando…" />}>
        <Quiz />
      </Suspense>
    </div>
  );
}
