import Link from "next/link";

const ABAS = [
  { href: "/meus-streamings", nome: "Os que assino" },
  { href: "/vale-a-pena", nome: "Vale a pena assinar?" },
] as const;

/** No celular, as duas páginas dividem o mesmo lugar no menu. */
export const AbasStreamings = ({ atual }: { atual: (typeof ABAS)[number]["href"] }) => (
  <nav aria-label="Streamings" className="mb-6 grid grid-cols-[2fr_3fr] rounded-2xl bg-painel p-1 lg:hidden">
    {ABAS.map(({ href, nome }) => (
      <Link
        key={href}
        href={href}
        aria-current={href === atual ? "page" : undefined}
        className="flex min-h-11 items-center justify-center rounded-xl px-2 text-center text-sm font-semibold text-suave aria-[current]:bg-painel-2 aria-[current]:text-texto"
      >
        {nome}
      </Link>
    ))}
  </nav>
);
