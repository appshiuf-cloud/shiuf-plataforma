import type { Modulo } from "@/base/modulos.ts";

export const precios: Modulo = {
  id: "precios",
  nombre: "SHIUF Precios",
  resumen: "Avisa cuando alguien vende tus productos por debajo de tu precio en Mercado Libre.",
  color: "celeste",
  menu: [
    { texto: "Resumen", ruta: "/precios", icono: "resumen" },
    { texto: "Alertas", ruta: "/precios/alertas", icono: "alertas" },
    { texto: "Vendedores", ruta: "/precios/vendedores", icono: "vendedores" },
    { texto: "Precios mínimos", ruta: "/precios/productos", icono: "productos" },
  ],
};
