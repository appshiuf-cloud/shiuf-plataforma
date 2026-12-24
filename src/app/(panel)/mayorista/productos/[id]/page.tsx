import { EditarProducto } from "@/modulos/mayorista/pantallas/producto.tsx";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditarProducto id={id} />;
}
