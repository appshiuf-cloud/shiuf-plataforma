import { DetallePedido } from "@/modulos/mayorista/pantallas/pedido.tsx";

export default async function Pagina({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  return <DetallePedido key={codigo} codigo={codigo} />;
}
