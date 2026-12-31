import { responder } from "@/lib/api";
import { verGrupo } from "@/lib/grupos";

export const GET = (requisicao: Request, { params }: RouteContext<"/api/grupo/[codigo]">) =>
  responder(async () => verGrupo((await params).codigo, requisicao.headers.get("x-pessoa")));
