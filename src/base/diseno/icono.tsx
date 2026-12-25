/** Trazo de 2 px con puntas redondas, como pide la marca. */
const TRAZOS = {
  inicio: "M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6",
  empresas: "M4 20V6l8-3v17M12 9h8v11M4 20h17M7.5 9h1M7.5 13h1M15.5 13h1M15.5 16.5h1",
  equipo: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c.4-3.6 3-5.5 6.5-5.500s6.1 1.9 6.5 5.500M16 4.500a3.5 3.5 0 0 1 0 6.200M18.5 14.800c1.8.8 2.8 2.6 3 5.2",
  ajustes: "M4 7h9M19 7h1M4 17h1M11 17h9M16 9.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M8 19.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  agenda: "M5 6h14v14H5zM5 10.500h14M9 3.500v4M15 3.500v4M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h.01",
  pedidos: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5",
  productos: "M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.5 8-4.500M12 12v9",
  clientes: "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M10 20v-5h4v5",
  tienda: "M5 8h14l1 12H4zM8.5 8V7a3.5 3.5 0 0 1 7 0v1",
  resumen: "M4 19V5M4 19h16M8 15l3.5-4 3 2.500L20 7",
  alertas: "M12 4a5.5 5.5 0 0 1 5.5 5.500c0 5 2 6 2 6.500h-15c0-.5 2-1.5 2-6.500A5.5 5.5 0 0 1 12 4M10 19.500a2 2 0 0 0 4 0",
  vendedores: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.5 20c.6-4 3.5-6 7.5-6s6.9 2 7.5 6",
  buscar: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13M15.5 15.500L20 20",
  flecha: "M5 12h14M13 6l6 6-6 6",
  volver: "M19 12H5M11 6l-6 6 6 6",
  mas: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  cerrar: "M6 6l12 12M18 6L6 18",
  listo: "M5 12.500l4.5 4.500L19 7.5",
  cambiar: "M8 10l4-4 4 4M8 14l4 4 4-4",
  excel: "M5 3h9l5 5v13H5zM14 3v5h5M9 12l5 5M14 12l-5 5",
  salir: "M14 4H5v16h9M10 12h10M16.5 8.500L20 12l-3.5 3.5",
  menu: "M4 7h16M4 12h16M4 17h16",
  escaner: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8v8M11 8v8M13.5 8v8M16 8v8",
  conexiones: "M9 8V3.500M15 8V3.500M6.5 8h11v3.500a5.5 5.5 0 0 1-11 0zM12 17v4",
  camara: "M4 8h3.500L9 5.500h6L16.5 8H20v11H4zM12 16.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
  foto: "M4 5h16v14H4zM4 16l4.5-4.500L13 16l3-3 4 4M15.5 9.500h.01",
  editar: "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3",
  copiar: "M9 9h11v11H9zM5 15H4V4h11v1",
  borrar: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5",
  envio: "M3 6h11v10H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  factura: "M6 3h9l4 4v14H6zM14.5 3v4.500H19M9.5 12h6M9.5 16h6",
  pago: "M3 6h18v12H3zM3 10h18M7 14.500h3",
  corazon: "M12 20S4 15 4 9a4.2 4.2 0 0 1 8-1.800A4.2 4.2 0 0 1 20 9c0 6-8 11-8 11",
  sol: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2.500v2M12 19.500v2M2.5 12h2M19.5 12h2M5.3 5.300l1.4 1.400M17.3 17.300l1.4 1.400M5.3 18.700l1.4-1.400M17.3 6.700l1.4-1.4",
  luna: "M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5",
  pantalla: "M4 5h16v11H4zM9 20h6M12 16v4",
  tarjetas: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  imprimir: "M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z",
  mensaje: "M4 5h16v11h-8l-5 4v-4H4zM8 9h8M8 12.500h5",
  mail: "M3.500 6h17v12h-17zM4 7l8 6 8-6",
  etiqueta: "M4 4h8l8 8-8 8-8-8zM8.500 8.500h.01",
  nota: "M5 4h14v11l-5 5H5zM14 20v-5h5M9 9h6M9 13h3",
  repetir: "M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, tamano = 20 }: { nombre: NombreIcono; tamano?: number }) {
  return (
    <svg className="icono" width={tamano} height={tamano} viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}

export type Color = "azul" | "violeta" | "agua" | "celeste" | "tinta";

/** Ícono en su cuadro, con el color plano del servicio: violeta vender, celeste precios, agua la cuenta, azul lo general. */
export function Signo({ nombre, color = "azul", grande }: { nombre: NombreIcono; color?: Color; grande?: boolean }) {
  return <i className={`signo ${color}${grande ? " grande" : ""}`} aria-hidden="true"><Icono nombre={nombre} tamano={grande ? 24 : 18} /></i>;
}
