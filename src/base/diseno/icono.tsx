/** Trazo de 2 px con puntas redondas, como pide la marca. */
const TRAZOS = {
  inicio: "M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6",
  empresas: "M4 20V6l8-3v17M12 9h8v11M4 20h17M7.5 9h1M7.5 13h1M15.5 13h1M15.5 16.5h1",
  equipo: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c.4-3.6 3-5.5 6.500-5.500s6.100 1.900 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 6.200M18.500 14.800c1.800.8 2.800 2.600 3 5.200",
  ajustes: "M4 7h9M19 7h1M4 17h1M11 17h9M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5",
  pedidos: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9.500 8h5M9.500 12h5",
  productos: "M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9",
  clientes: "M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M10 20v-5h4v5",
  tienda: "M5 8h14l1 12H4zM8.500 8V7a3.500 3.500 0 0 1 7 0v1",
  resumen: "M4 19V5M4 19h16M8 15l3.500-4 3 2.500L20 7",
  alertas: "M12 4a5.500 5.500 0 0 1 5.500 5.500c0 5 2 6 2 6.500h-15c0-.5 2-1.500 2-6.500A5.500 5.500 0 0 1 12 4M10 19.500a2 2 0 0 0 4 0",
  vendedores: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.500 20c.6-4 3.500-6 7.500-6s6.900 2 7.500 6",
  buscar: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13M15.500 15.500L20 20",
  flecha: "M5 12h14M13 6l6 6-6 6",
  volver: "M19 12H5M11 6l-6 6 6 6",
  mas: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  cerrar: "M6 6l12 12M18 6L6 18",
  listo: "M5 12.500l4.500 4.500L19 7.500",
  cambiar: "M8 10l4-4 4 4M8 14l4 4 4-4",
  excel: "M5 3h9l5 5v13H5zM14 3v5h5M9 12l5 5M14 12l-5 5",
  salir: "M14 4H5v16h9M10 12h10M16.500 8.500L20 12l-3.500 3.500",
  menu: "M4 7h16M4 12h16M4 17h16",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, tamano = 20 }: { nombre: NombreIcono; tamano?: number }) {
  return (
    <svg className="icono" width={tamano} height={tamano} viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
