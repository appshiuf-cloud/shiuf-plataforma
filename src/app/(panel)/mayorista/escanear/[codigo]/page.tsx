import { Escanear } from "@/modulos/mayorista/pantallas/escanear.tsx";

export default async function Pagina({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  return <Escanear key={codigo} pedido={codigo} />;
}
