"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FaArrowLeft } from "react-icons/fa6";

/** Páginas abertas nesta visita, até a atual. */
const trilha: string[] = [];

/** Para onde voltar quando a pessoa chegou direto nesta página, por um link. */
function acima(caminho: string): string | null {
  if (/^\/grupo\/./.test(caminho)) return "/grupo";
  if (/^\/(descobrir|grupo)$/.test(caminho)) return "/escolher";
  if (caminho === "/comparar") return "/minha-lista";
  if (/^\/(filme|serie|sobre|numeros)(\/|$)/.test(caminho)) return "/";
  // As abas do menu são o topo: não há para onde voltar.
  return null;
}

/** No celular, aparece nas páginas de dentro, como nos aplicativos de streaming. */
export function BotaoVoltar({ caminho }: { caminho: string }) {
  const rota = useRouter();
  const destino = acima(caminho);

  useEffect(() => {
    if (caminho === trilha.at(-1)) return;
    if (caminho === trilha.at(-2)) trilha.pop();
    else trilha.push(caminho);
  }, [caminho]);

  if (!destino) return null;
  return (
    <Link
      href={destino}
      aria-label="Voltar"
      onClick={(e) => {
        // Quem veio de outra página do site volta para o mesmo ponto dela.
        if (trilha.length < 2 || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        rota.back();
      }}
      className="-ml-3 grid size-11 shrink-0 place-items-center rounded-xl text-lg lg:hidden"
    >
      <FaArrowLeft aria-hidden="true" />
    </Link>
  );
}
