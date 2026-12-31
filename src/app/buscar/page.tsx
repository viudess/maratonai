import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Aviso } from "@/components/Aviso";
import { Grade } from "@/components/Cartao";
import { Catalogo } from "@/components/Catalogo";
import { FormularioBusca } from "@/components/FormularioBusca";
import { lerBusca, urlBusca, type Busca } from "@/lib/domain/busca";
import { intercalar } from "@/lib/domain/intercalar";
import { semIds } from "@/lib/domain/plataformas";
import type { Pagina, Titulo } from "@/lib/domain/types";
import { descobrir, generosParaBusca, pesquisar, plataformas } from "@/lib/tmdb/catalogo";

export const metadata: Metadata = {
  title: "Buscar filmes e séries",
  description: "Busque por nome ou filtre por gênero, ano, nota, duração, classificação e streaming.",
};

export default function PaginaBusca({ searchParams }: PageProps<"/buscar">) {
  return (
    <div className="miolo pt-5 lg:pt-10">
      <h1 className="titulo mb-4 sm:mb-6 text-3xl sm:text-5xl">Buscar filmes e séries</h1>
      <Suspense fallback={<p role="status" className="text-suave">Buscando…</p>}>
        <Catalogo
          conteudo={async () => <Resultado busca={lerBusca(await searchParams)} />}
        />
      </Suspense>
    </div>
  );
}

async function Resultado({ busca }: { busca: Busca }) {
  const [resultado, catalogo] = await Promise.all([consultar(busca), plataformas()]);
  return (
    <>
      {/* A chave recria o formulário quando a navegação muda os filtros. */}
      <FormularioBusca key={urlBusca(busca)} busca={busca} plataformas={catalogo.map(semIds)} />
      <h2 className="sr-only">Resultados</h2>
      <div className="mt-5 sm:mt-8">
        {resultado.itens.length > 0 ? (
          <Grade titulos={resultado.itens} />
        ) : (
          <Aviso titulo="Nada encontrado">
            <p>Confira se o nome está certo ou retire algum filtro.</p>
          </Aviso>
        )}
      </div>
      <Paginacao busca={busca} total={resultado.totalPaginas} />
    </>
  );
}

async function consultar(b: Busca): Promise<Pagina<Titulo>> {
  if (b.texto) return pesquisar(b.texto, b.tipo, b.ano, b.pagina);

  // Classificação indicativa só existe como filtro para filmes no TMDB.
  const tipos = b.tipo ? [b.tipo] : b.classificacao ? (["filme"] as const) : (["filme", "serie"] as const);
  const paginas = await Promise.all(
    tipos.map((tipo) => {
      const generos = generosParaBusca(b.genero, tipo);
      if (generos?.length === 0) return { itens: [], pagina: 1, totalPaginas: 0 };
      return descobrir(tipo, {
        generos,
        ano: b.ano,
        notaMin: b.nota,
        votosMin: b.nota ? 100 : undefined,
        duracaoMax: b.duracao,
        classificacaoMax: b.classificacao,
        plataformas: b.plataforma ? [b.plataforma] : [],
        ordem: b.ordem,
        pagina: b.pagina,
      });
    }),
  );
  return {
    itens: intercalar(paginas[0].itens, paginas[1]?.itens ?? []),
    pagina: b.pagina,
    totalPaginas: Math.max(...paginas.map((p) => p.totalPaginas)),
  };
}

function Paginacao({ busca, total }: { busca: Busca; total: number }) {
  if (total <= 1) return null;
  return (
    <nav aria-label="Páginas" className="mt-12 flex items-center justify-center gap-5">
      {busca.pagina > 1 && (
        <Link href={urlBusca({ ...busca, pagina: busca.pagina - 1 })} className="botao botao-linha">
          Anterior
        </Link>
      )}
      <span className="text-suave">
        Página {busca.pagina} de {total}
      </span>
      {busca.pagina < total && (
        <Link href={urlBusca({ ...busca, pagina: busca.pagina + 1 })} className="botao botao-linha">
          Próxima
        </Link>
      )}
    </nav>
  );
}
