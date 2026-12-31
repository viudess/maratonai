import Link from "next/link";
import { Aviso } from "@/components/Aviso";

export default function NaoEncontrada() {
  return (
    <div className="miolo pt-16">
      <Aviso titulo="Essa página não existe">
        <p>O endereço pode estar errado, ou o título saiu do catálogo.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3 text-texto">
          <Link href="/" className="botao botao-roxo">
            Ir para o início
          </Link>
          <Link href="/buscar" className="botao botao-linha">
            Buscar um título
          </Link>
        </div>
      </Aviso>
    </div>
  );
}
