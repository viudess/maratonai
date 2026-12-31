import Link from "next/link";

export function Rodape() {
  return (
    <footer className="mt-14 border-t border-linha pb-20 lg:mt-24 text-sm text-suave lg:pb-0">
      <div className="miolo flex flex-col gap-6 py-7 lg:py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex max-w-2xl items-center gap-5">
          <a href="https://www.themoviedb.org" className="shrink-0">
            <img src="/tmdb.svg" alt="TMDB" width={56} height={40} />
          </a>
          <p>
            Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB. Dados de
            onde assistir fornecidos pela{" "}
            <a href="https://www.justwatch.com/br" className="underline hover:text-texto">
              JustWatch
            </a>
            .
          </p>
        </div>
        <p className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/" className="underline hover:text-texto">
            Início
          </Link>
          <Link href="/sobre" className="underline hover:text-texto">
            Sobre o projeto
          </Link>
          <a href="https://github.com/viudess/maratonai" className="underline hover:text-texto">
            Código no GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
