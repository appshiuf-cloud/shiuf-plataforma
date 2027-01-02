import { DetalleFicha } from "@/modulos/turnos/pantallas/fichas.tsx";
import { EnNavegador } from "@/modulos/turnos/pantallas/en-navegador.tsx";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EnNavegador><DetalleFicha key={id} id={id} /></EnNavegador>;
}
