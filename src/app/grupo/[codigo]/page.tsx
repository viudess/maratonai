import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando } from "@/components/Aviso";
import { SalaGrupo } from "@/components/SalaGrupo";

export const metadata: Metadata = {
  title: "Bora escolher o que assistir?",
  description: "Entre no grupo, arraste as cartas e descubra o filme de que todo mundo gostou.",
  robots: { index: false },
};

export default function PaginaSala() {
  return (
    <div className="miolo pt-3 sm:pt-5 lg:pt-10">
      <Suspense fallback={<Carregando texto="Abrindo o grupo…" />}>
        <SalaGrupo />
      </Suspense>
    </div>
  );
}
