import { FichaCliente } from "@/modulos/mayorista/pantallas/clientes.tsx";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FichaCliente id={id} />;
}
