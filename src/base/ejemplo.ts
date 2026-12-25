import type { Empresa, Persona } from "./tipos.ts";

/** Con esto arranca cualquier empresa nueva. */
export const COMUN = { dolar: 1500, ivaIncluido: false, mail: "", telefono: "", conexiones: {} } satisfies Partial<Empresa>;

/** Datos de ejemplo del paso 1. Las empresas y las personas son inventadas. */
export const EMPRESAS: Empresa[] = [
  {
    id: "anden",
    nombre: "Distribuidora Andén",
    color: "#0f6b5c",
    direccion: "anden",
    modulos: ["mayorista", "precios"],
    compraMinima: 150000,
    entregas: ["Reparto propio", "Retiro en depósito"],
    pagos: ["Transferencia", "Efectivo"],
    toleranciaPrecio: 2,
    ...COMUN,
    mail: "ventas@ejemplo.com",
    telefono: "11 5555 0101",
    conexiones: {
      wix: { stockManda: "shiuf", envia: ["Precio", "Stock", "Fotos"], ultima: "Hoy, 9:20" },
      andreani: { stockManda: "shiuf", envia: ["Dirección del cliente", "Peso y medidas"], ultima: "Ayer, 18:10" },
    },
  },
  {
    id: "ombu",
    nombre: "Ferretería Ombú",
    color: "#a8321f",
    direccion: "ombu",
    modulos: ["mayorista"],
    compraMinima: 80000,
    entregas: ["Retiro en local"],
    pagos: ["Transferencia"],
    toleranciaPrecio: 0,
    ...COMUN,
  },
  { id: "carla", nombre: "Carla Méndez", color: "#5b3a8c", direccion: "carla-mendez", modulos: ["turnos"], compraMinima: 0, entregas: [], pagos: ["Transferencia"], toleranciaPrecio: 0, ...COMUN, mail: "carla@ejemplo.com", telefono: "11 5555 0102" },
  { id: "nacar", nombre: "Estudio Nácar", color: "#9c3557", direccion: "estudio-nacar", modulos: ["turnos"], compraMinima: 0, entregas: [], pagos: ["Transferencia", "Efectivo"], toleranciaPrecio: 0, ...COMUN, mail: "hola@ejemplo.com", telefono: "11 5555 0103" },
];

export const PERSONAS: Persona[] = [
  { id: "p1", empresaId: "anden", nombre: "Marina Ledesma", mail: "marina@ejemplo.com", rol: "duenio" },
  { id: "p2", empresaId: "anden", nombre: "Tomás Ibarra", mail: "tomas@ejemplo.com", rol: "encargado" },
  { id: "p3", empresaId: "anden", nombre: "Lucía Paz", mail: "lucia@ejemplo.com", rol: "vendedor" },
  { id: "p4", empresaId: "ombu", nombre: "Ramiro Sosa", mail: "ramiro@ejemplo.com", rol: "duenio" },
  { id: "p5", empresaId: "carla", nombre: "Carla Méndez", mail: "carla@ejemplo.com", rol: "duenio" },
  { id: "p6", empresaId: "nacar", nombre: "Julia Nácar", mail: "julia@ejemplo.com", rol: "duenio" },
];
