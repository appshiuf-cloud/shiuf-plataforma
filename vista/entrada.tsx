import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Inicio } from "@/armado/inicio.tsx";
import { Marco } from "@/armado/marco.tsx";
import { MODULOS } from "@/armado/modulos.ts";
import { Proveedores } from "@/armado/proveedores.tsx";
import { BotonEnlace, Vacio } from "@/base/diseno/piezas.tsx";
import "@/base/diseno/estilos.css";
import { Clientes } from "@/modulos/mayorista/pantallas/clientes.tsx";
import { DetallePedido } from "@/modulos/mayorista/pantallas/pedido.tsx";
import { Pedidos } from "@/modulos/mayorista/pantallas/pedidos.tsx";
import { Productos } from "@/modulos/mayorista/pantallas/productos.tsx";
import { MisPedidos, Tienda } from "@/modulos/mayorista/pantallas/tienda.tsx";
import { Ajustes } from "@/modulos/plataforma/pantallas/ajustes.tsx";
import { Empresas } from "@/modulos/plataforma/pantallas/empresas.tsx";
import { Equipo } from "@/modulos/plataforma/pantallas/equipo.tsx";
import { Ingresar } from "@/modulos/plataforma/pantallas/ingresar.tsx";
import { Alertas } from "@/modulos/precios/pantallas/alertas.tsx";
import { PreciosMinimos } from "@/modulos/precios/pantallas/productos.tsx";
import { Resumen } from "@/modulos/precios/pantallas/resumen.tsx";
import { DetalleVendedor, Vendedores } from "@/modulos/precios/pantallas/vendedores.tsx";
import { usePathname } from "./navegacion.ts";

const SUELTAS: Record<string, () => React.ReactNode> = { "/ingresar": () => <Ingresar />, "/tienda": () => <Tienda />, "/tienda/pedidos": () => <MisPedidos /> };
const PANEL: Record<string, () => React.ReactNode> = {
  "/inicio": () => <Inicio />,
  "/empresas": () => <Empresas modulos={MODULOS} />,
  "/equipo": () => <Equipo />,
  "/ajustes": () => <Ajustes modulos={MODULOS} />,
  "/mayorista/pedidos": () => <Pedidos />,
  "/mayorista/productos": () => <Productos />,
  "/mayorista/clientes": () => <Clientes />,
  "/precios": () => <Resumen />,
  "/precios/alertas": () => <Alertas />,
  "/precios/vendedores": () => <Vendedores />,
  "/precios/productos": () => <PreciosMinimos />,
};

function Vista() {
  const ruta = usePathname();
  useEffect(() => { scrollTo(0, 0); }, [ruta]);
  if (SUELTAS[ruta]) return SUELTAS[ruta]();
  const corte = ruta.lastIndexOf("/");
  const [padre, hijo] = [ruta.slice(0, corte), ruta.slice(corte + 1)];
  const pantalla = PANEL[ruta]?.()
    ?? (padre === "/mayorista/pedidos" ? <DetallePedido key={hijo} codigo={hijo} /> : null)
    ?? (padre === "/precios/vendedores" ? <DetalleVendedor key={hijo} id={hijo} /> : null)
    ?? <Vacio titulo="Esa pantalla no existe" accion={<BotonEnlace href="/inicio">Ir al inicio</BotonEnlace>}>Puede haber cambiado de lugar.</Vacio>;
  return <Marco>{pantalla}</Marco>;
}

createRoot(document.getElementById("app")!).render(<Proveedores><Vista /></Proveedores>);
