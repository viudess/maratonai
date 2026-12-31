import Link from "next/link";
import { urlBusca, type Busca } from "@/lib/domain/busca";

const GENEROS = [
  ["comedia", "Comédia"],
  ["acao", "Ação"],
  ["terror", "Terror"],
  ["drama", "Drama"],
  ["romance", "Romance"],
  ["ficcao-cientifica", "Ficção científica"],
  ["animacao", "Animação"],
  ["documentario", "Documentário"],
] as const;

const SEM_FILTRO: Busca = { texto: "", tipo: null, ordem: "popularidade", pagina: 1 };

/** Fila de categorias no topo, só no celular. Tocar na que está ativa desfaz a escolha. */
export function Atalhos({ busca = SEM_FILTRO }: { busca?: Busca }) {
  const base = { ...busca, pagina: 1 };
  const itens = [
    ...([["filme", "Filmes"], ["serie", "Séries"]] as const).map(([tipo, nome]) => ({
      nome,
      ativo: busca.tipo === tipo,
      href: urlBusca({ ...base, tipo: busca.tipo === tipo ? null : tipo }),
    })),
    // O TMDB não combina busca por nome com gênero.
    ...(busca.texto ? [] : GENEROS).map(([genero, nome]) => ({
      nome,
      ativo: busca.genero === genero,
      href: urlBusca({ ...base, genero: busca.genero === genero ? undefined : genero }),
    })),
  ];
  return (
    <nav aria-label="Categorias" className="-mx-4 sm:hidden">
      <ul className="flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {itens.map(({ nome, ativo, href }) => (
          <li key={nome} className="shrink-0">
            <Link
              href={href}
              aria-current={ativo ? "true" : undefined}
              className="flex min-h-11 items-center rounded-xl border-[1.5px] border-linha px-4 text-sm font-semibold aria-[current]:border-verde aria-[current]:bg-verde aria-[current]:text-[#04150c]"
            >
              {nome}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
