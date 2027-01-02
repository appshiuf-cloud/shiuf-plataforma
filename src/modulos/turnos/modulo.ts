import type { Modulo } from "@/base/modulos.ts";

export const turnos: Modulo = {
  id: "turnos",
  nombre: "SHIUF Turnos",
  resumen: "Agenda, fichas y una página para que cada persona saque su turno.",
  color: "agua",
  menu: [
    { texto: "Agenda", ruta: "/turnos", icono: "agenda" },
    { texto: "Fichas", ruta: "/turnos/fichas", icono: "nota" },
    { texto: "Cómo atiendo", ruta: "/turnos/atencion", icono: "ajustes" },
    { texto: "Mi página", ruta: "/reservar", icono: "pantalla" },
  ],
};
