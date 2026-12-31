import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando } from "@/components/Aviso";
import { metadadosDoTitulo, PaginaTitulo } from "@/components/PaginaTitulo";

export async function generateMetadata({ params }: PageProps<"/serie/[id]">): Promise<Metadata> {
  return metadadosDoTitulo("serie", (await params).id);
}

export default function Pagina({ params }: PageProps<"/serie/[id]">) {
  return (
    <Suspense fallback={<Carregando texto="Carregando…" />}>
      {params.then(({ id }) => (
        <PaginaTitulo tipo="serie" id={id} />
      ))}
    </Suspense>
  );
}
