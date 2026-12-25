import { DetalleFicha } from "@/modulos/turnos/pantallas/fichas.tsx";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleFicha key={id} id={id} />;
}
