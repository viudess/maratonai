import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando } from "@/components/Aviso";
import { metadadosDoTitulo, PaginaTitulo } from "@/components/PaginaTitulo";

export async function generateMetadata({ params }: PageProps<"/filme/[id]">): Promise<Metadata> {
  return metadadosDoTitulo("filme", (await params).id);
}

export default function Pagina({ params }: PageProps<"/filme/[id]">) {
  return (
    <Suspense fallback={<Carregando texto="Carregando…" />}>
      {params.then(({ id }) => (
        <PaginaTitulo tipo="filme" id={id} />
      ))}
    </Suspense>
  );
}
