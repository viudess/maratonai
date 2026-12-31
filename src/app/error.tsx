"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { FalhaDeConexao } from "@/components/Aviso";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="miolo pt-16">
      <FalhaDeConexao
        repetir={() =>
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
      />
      <p className="mt-4 text-center">
        <Link href="/" className="inline-flex min-h-11 items-center text-lilas underline">
          Ir para o início
        </Link>
      </p>
    </div>
  );
}
