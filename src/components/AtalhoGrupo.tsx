import Link from "next/link";
import { connection } from "next/server";
import { FaUserGroup } from "react-icons/fa6";
import { bancoConfigurado } from "@/lib/banco";

/** Só convida para o grupo quando há um banco para juntar os votos. Use dentro de <Suspense>. */
export async function AtalhoGrupo() {
  await connection();
  if (!bancoConfigurado()) return null;
  return (
    <Link href="/grupo" className="botao botao-linha max-sm:px-3 max-sm:text-sm">
      <FaUserGroup className="max-[21rem]:hidden" aria-hidden="true" />
      <span>
        <span className="max-sm:sr-only">Escolher </span>
        <span className="inline-block max-sm:first-letter:uppercase">em grupo</span>
      </span>
    </Link>
  );
}
