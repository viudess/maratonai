import Link from "next/link";
import { Aviso } from "@/components/Aviso";

export default function NaoEncontrada() {
  return (
    <div className="miolo pt-16">
      <Aviso titulo="Essa página não existe">
        <p>O endereço pode estar errado, ou o título saiu do catálogo.</p>
        <Link href="/buscar" className="botao botao-roxo mt-5">
          Buscar um título
        </Link>
      </Aviso>
    </div>
  );
}
