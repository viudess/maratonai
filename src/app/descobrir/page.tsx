import type { Metadata } from "next";
import { Suspense } from "react";
import { AtalhoGrupo } from "@/components/AtalhoGrupo";
import { Descobrir } from "@/components/Descobrir";

export const metadata: Metadata = {
  title: "Seleção",
  description:
    "Arraste para a direita o que quer ver e para a esquerda o que não quer. Cada carta traz sinopse, nota e onde assistir.",
};

export default function PaginaDescobrir() {
  return (
    <div className="miolo pt-4 lg:pt-10">
      <div className="mx-auto mb-4 flex max-w-248 items-center justify-between gap-3">
        <div>
          <h1 className="titulo text-4xl sm:text-3xl sm:text-5xl">Seleção</h1>
          <p className="mt-1 text-suave max-sm:sr-only">
            Arraste: direita guarda, esquerda passa, para cima compara.
          </p>
        </div>
        <Suspense>
          <AtalhoGrupo />
        </Suspense>
      </div>
      <Descobrir />
    </div>
  );
}
