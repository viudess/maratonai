import Link from "next/link";
import { connection } from "next/server";
import { FaUserGroup } from "react-icons/fa6";
import { bancoConfigurado } from "@/lib/banco";

/** Só convida para o grupo quando há um banco para juntar os votos. Use dentro de <Suspense>. */
export async function AtalhoGrupo() {
  await connection();
  if (!bancoConfigurado()) return null;
  return (
    <Link href="/grupo" className="botao botao-linha">
      <FaUserGroup aria-hidden="true" /> Escolher em grupo
    </Link>
  );
}
