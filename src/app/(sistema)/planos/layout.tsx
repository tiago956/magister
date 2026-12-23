import { redirect } from "next/navigation";
import { fazPedagogico, perfilAtual } from "@/lib/dados";

/** A Equipe de gestão (marketing, zeladoria, recepção) não usa a parte pedagógica. */
export default async function SoPedagogico({ children }: { children: React.ReactNode }) {
  if (!fazPedagogico(await perfilAtual())) redirect("/");
  return children;
}
