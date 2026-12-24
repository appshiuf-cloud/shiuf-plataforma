import { MODULOS } from "@/armado/modulos.ts";
import { Empresas } from "@/modulos/plataforma/pantallas/empresas.tsx";

export default function Pagina() {
  return <Empresas modulos={MODULOS} />;
}
