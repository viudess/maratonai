import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FaArrowRight, FaLayerGroup } from "react-icons/fa6";
import { AtalhoGrupo } from "@/components/AtalhoGrupo";
import { Atalhos } from "@/components/Atalhos";
import { FileiraCarregando } from "@/components/Cartao";
import { Catalogo } from "@/components/Catalogo";
import { Fichario, type Destaque } from "@/components/Fichario";
import { Fileira } from "@/components/Fileira";
import { ConviteStreamings, NosMeusStreamings } from "@/components/NosMeusStreamings";
import { ParaVoce } from "@/components/ParaVoce";
import { corDaImagem } from "@/lib/cor-da-imagem";
import { incluidas } from "@/lib/domain/plataformas";
import { HUMORES } from "@/lib/domain/sugestoes";
import { chaveConfigurada } from "@/lib/tmdb/cliente";
import { descobrir, emAlta, ondeVer } from "@/lib/tmdb/catalogo";

const MAX_DESTAQUES = 5;

export default function Inicio() {
  return (
    <div className="miolo space-y-9 pt-3 sm:space-y-16 sm:pt-12">
      <Atalhos />

      <Suspense fallback={<Fichario convite={<Convite />} destaques={[]} />}>
        <Destaques />
      </Suspense>

      <ParaVoce />

      <NosMeusStreamings />

      <Suspense
        fallback={
          <div className="space-y-9 sm:space-y-16">
            <FileiraCarregando />
            <FileiraCarregando />
          </div>
        }
      >
        <Catalogo conteudo={() => <Fileiras />} />
      </Suspense>

      <ConviteStreamings />
    </div>
  );
}

const Jogos = () => (
  <section className="flex flex-col gap-5 rounded-3xl bg-painel p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
    <div className="max-w-2xl">
      <h2 className="titulo text-2xl sm:text-3xl">Prefere ir passando as opções?</h2>
      <p className="mt-2 text-suave">
        Veja uma carta por vez, com sinopse e streaming, e arraste para guardar o que gostar.
      </p>
    </div>
    <div className="flex shrink-0 flex-wrap gap-2.5 sm:gap-3">
      <Link href="/descobrir" className="botao botao-roxo">
        <FaLayerGroup aria-hidden="true" /> Abrir a seleção
      </Link>
      <Suspense>
        <AtalhoGrupo />
      </Suspense>
    </div>
  </section>
);

const Convite = () => (
  <div className="relative flex h-full items-center p-5 sm:p-8">
    <svg
      viewBox="0 0 100 116"
      className="absolute -bottom-10 right-10 hidden h-[88%] text-[#4c00c9] lg:block"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 14v88c0 11 12 17 21 11l70-44c8-5 8-17 0-22L21 3C12-3 0 3 0 14Z"
      />
    </svg>
    <div className="relative">
      <h1 className="titulo max-w-3xl text-4xl sm:text-7xl lg:text-8xl">
        O que você quer sentir hoje?
      </h1>
      <p className="mt-3 max-w-xl sm:mt-5 sm:text-lg">
        Escolha um humor e responda mais três perguntas. A gente mostra três opções e em qual
        streaming cada uma está.
      </p>
      <ul className="mt-5 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
        {Object.entries(HUMORES).map(([chave, { nome }]) => (
          <li key={chave}>
            <Link
              href={`/escolher?humor=${chave}`}
              className="botao bg-white text-[#2b0072] hover:bg-verde hover:text-[#04150c]"
            >
              {/* "Rir" em vez de "Quero rir": a pergunta já está no título. */}
              <span>
                <span className="max-sm:sr-only">Quero </span>
                <span className="inline-block max-sm:first-letter:uppercase">
                  {nome.replace("Quero ", "")}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

async function Destaques() {
  await connection();
  // O convite não depende do catálogo: se ele falhar, o banner continua inteiro.
  const destaques = chaveConfigurada() ? await buscarDestaques().catch(registrar) : [];
  return <Fichario convite={<Convite />} destaques={destaques} />;
}

function registrar(erro: unknown): Destaque[] {
  console.error(erro);
  return [];
}

/** Filmes em alta com imagem, começando pelos que já estão em algum streaming. */
async function buscarDestaques(): Promise<Destaque[]> {
  const candidatos = (await emAlta()).filter((t) => t.tipo === "filme" && t.fundo).slice(0, 10);
  const comOnde = await Promise.all(
    candidatos.map(async ({ tipo, id, nome, ano, poster, fundo, sinopse, nota }) => {
      const d = await ondeVer(tipo, id);
      return {
        titulo: { tipo, id, nome, ano, poster, fundo, sinopse, nota },
        onde: d ? incluidas(d).slice(0, 2) : [],
      };
    }),
  );
  const escolhidos = [
    ...comOnde.filter((d) => d.onde.length > 0),
    ...comOnde.filter((d) => d.onde.length === 0),
  ].slice(0, MAX_DESTAQUES);
  return Promise.all(
    escolhidos.map(async (d) => ({
      ...d,
      cor: d.titulo.fundo ? await corDaImagem(d.titulo.fundo).catch(() => null) : null,
    })),
  );
}

async function Fileiras() {
  const [alta, curtos, series] = await Promise.all([
    emAlta(),
    descobrir("filme", {
      duracaoMax: 100,
      notaMin: 7,
      ordem: "popularidade",
      votosMin: 500,
      soIncluidos: true,
    }),
    descobrir("serie", { notaMin: 8, votosMin: 500, soIncluidos: true }),
  ]);
  return (
    <div className="space-y-9 sm:space-y-16">
      <Fileira nome="Em alta nesta semana" titulos={alta} />
      <Jogos />
      <Fileira
        nome="Filmes bons de até 1h40"
        titulos={curtos.itens}
        extra={<VerTodos href="/buscar?tipo=filme&duracao=100&nota=7" />}
      />
      <Fileira
        nome="Séries com nota 8 ou mais"
        titulos={series.itens}
        extra={<VerTodos href="/buscar?tipo=serie&nota=8" />}
      />
    </div>
  );
}

const VerTodos = ({ href }: { href: string }) => (
  <Link
    href={href}
    className="flex shrink-0 items-center gap-2 font-medium text-lilas hover:underline"
  >
    Ver mais <FaArrowRight className="size-3" aria-hidden="true" />
  </Link>
);
