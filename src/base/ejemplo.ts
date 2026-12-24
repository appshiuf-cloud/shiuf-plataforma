import type { Empresa, Persona } from "./tipos.ts";

/** Datos de ejemplo del paso 1. Las empresas y las personas son inventadas. */
export const EMPRESAS: Empresa[] = [
  {
    id: "anden",
    nombre: "Distribuidora Andén",
    color: "#0f6b5c",
    direccion: "anden",
    modulos: ["mayorista", "precios"],
    moneda: "ARS",
    compraMinima: 150000,
    entregas: ["Reparto propio", "Retiro en depósito"],
    pagos: ["Transferencia", "Efectivo"],
    toleranciaPrecio: 2,
  },
  {
    id: "ombu",
    nombre: "Ferretería Ombú",
    color: "#a8321f",
    direccion: "ombu",
    modulos: ["mayorista"],
    moneda: "ARS",
    compraMinima: 80000,
    entregas: ["Retiro en local"],
    pagos: ["Transferencia"],
    toleranciaPrecio: 0,
  },
];

export const PERSONAS: Persona[] = [
  { id: "p1", empresaId: "anden", nombre: "Marina Ledesma", mail: "marina@ejemplo.com", rol: "duenio" },
  { id: "p2", empresaId: "anden", nombre: "Tomás Ibarra", mail: "tomas@ejemplo.com", rol: "encargado" },
  { id: "p3", empresaId: "anden", nombre: "Lucía Paz", mail: "lucia@ejemplo.com", rol: "vendedor" },
  { id: "p4", empresaId: "ombu", nombre: "Ramiro Sosa", mail: "ramiro@ejemplo.com", rol: "duenio" },
];
