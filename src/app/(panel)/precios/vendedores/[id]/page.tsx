import { DetalleVendedor } from "@/modulos/precios/pantallas/vendedores.tsx";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleVendedor key={id} id={id} />;
}
