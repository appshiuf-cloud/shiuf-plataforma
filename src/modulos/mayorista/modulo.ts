import type { Modulo } from "@/base/modulos.ts";

export const mayorista: Modulo = {
  id: "mayorista",
  nombre: "SHIUF Mayorista",
  resumen: "Lista de precios, pedidos y clientes mayoristas.",
  color: "violeta",
  menu: [
    { texto: "Pedidos", ruta: "/mayorista/pedidos", icono: "pedidos" },
    { texto: "Productos", ruta: "/mayorista/productos", icono: "productos" },
    { texto: "Escanear", ruta: "/mayorista/escanear", icono: "escaner" },
    { texto: "Clientes", ruta: "/mayorista/clientes", icono: "clientes" },
    { texto: "Ver mi tienda", ruta: "/tienda", icono: "tienda" },
  ],
};
