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
    <div className="miolo pt-3 sm:pt-4 lg:pt-10">
      <Descobrir
        atalho={
          <Suspense>
            <AtalhoGrupo />
          </Suspense>
        }
      />
    </div>
  );
}
