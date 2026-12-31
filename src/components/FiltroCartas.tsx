import { GENEROS } from "@/lib/domain/generos";

export interface Filtro {
  tipo: "tudo" | "filme" | "serie";
  genero: string;
  soMeus: boolean;
}

export const FILTRO_INICIAL: Filtro = { tipo: "tudo", genero: "", soMeus: true };

/** Tipo, gênero e streamings: os mesmos campos em Descobrir e ao criar um grupo. */
export function CamposFiltro({
  filtro,
  mudar,
  temStreamings,
}: {
  filtro: Filtro;
  mudar: (filtro: Filtro) => void;
  temStreamings: boolean;
}) {
  return (
    <>
      <label>
        <span className="sr-only">Tipo</span>
        <select
          value={filtro.tipo}
          onChange={(e) => mudar({ ...filtro, tipo: e.target.value as Filtro["tipo"], genero: "" })}
          className="campo"
        >
          <option value="tudo">Filmes e séries</option>
          <option value="filme">Filmes</option>
          <option value="serie">Séries</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Gênero</span>
        <select
          value={filtro.genero}
          onChange={(e) => mudar({ ...filtro, genero: e.target.value })}
          className="campo"
        >
          <option value="">Todos os gêneros</option>
          {GENEROS.filter((g) => filtro.tipo === "tudo" || g[filtro.tipo].length > 0).map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.nome}
            </option>
          ))}
        </select>
      </label>
      {temStreamings && (
        <label className="col-span-2 flex min-h-11 items-center gap-2.5">
          <input
            type="checkbox"
            checked={filtro.soMeus}
            onChange={(e) => mudar({ ...filtro, soMeus: e.target.checked })}
            className="size-5 accent-verde"
          />
          Só nos meus streamings
        </label>
      )}
    </>
  );
}
