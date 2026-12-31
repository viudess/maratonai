import type { Plataforma } from "@/lib/domain/types";
import { Imagem } from "./Imagem";

/** Decorativo: o nome da plataforma sempre aparece ao lado. */
export function LogoPlataforma({ plataforma, className = "size-11" }: { plataforma: Plataforma; className?: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-xl bg-painel-2 ${className}`}>
      {plataforma.logo && (
        <Imagem tipo="logo" caminho={plataforma.logo} alt="" sizes="3rem" className="size-full object-cover" />
      )}
    </span>
  );
}
