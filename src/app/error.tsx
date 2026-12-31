"use client";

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
    </div>
  );
}
