const BASE = process.env.NEXT_PUBLIC_TMDB_IMAGE_URL ?? "https://image.tmdb.org/t/p";

// Larguras que o TMDB oferece para cada tipo de imagem.
const LARGURAS = {
  poster: [185, 342, 500, 780],
  fundo: [300, 780, 1280],
  foto: [45, 185],
  logo: [45, 92, 154],
} as const;

interface Props {
  tipo: keyof typeof LARGURAS;
  caminho: string;
  alt: string;
  sizes: string;
  className?: string;
  prioridade?: boolean;
}

export const urlImagem = (caminho: string, largura: number) => `${BASE}/w${largura}${caminho}`;

/** O próprio TMDB serve cada imagem em várias larguras; o navegador escolhe. */
export function Imagem({ tipo, caminho, alt, sizes, className, prioridade }: Props) {
  const larguras = LARGURAS[tipo];
  return (
    <img
      src={urlImagem(caminho, larguras[1])}
      srcSet={larguras.map((l) => `${urlImagem(caminho, l)} ${l}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      className={className}
      loading={prioridade ? "eager" : "lazy"}
      fetchPriority={prioridade ? "high" : undefined}
      decoding="async"
    />
  );
}
