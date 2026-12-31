import { connection } from "next/server";
import type { ReactNode } from "react";
import { chaveConfigurada } from "@/lib/tmdb/cliente";
import { Aviso } from "./Aviso";

/**
 * Só monta o conteúdo quando chega uma visita, e não no build: assim dá para
 * compilar o site sem a chave do TMDB. Use dentro de <Suspense>.
 */
export async function Catalogo({ conteudo }: { conteudo: () => ReactNode | Promise<ReactNode> }) {
  await connection();
  if (!chaveConfigurada()) {
    return (
      <Aviso titulo="Falta configurar a chave do TMDB">
        <p>
          Defina a variável de ambiente <code>TMDB_API_TOKEN</code> e inicie o site de novo. O
          passo a passo está no README do projeto.
        </p>
      </Aviso>
    );
  }
  return conteudo();
}
