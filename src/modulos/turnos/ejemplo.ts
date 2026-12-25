import type { Ficha, Oficio, Turno } from "./tipos.ts";

/** Datos inventados. Dos oficios distintos sobre el mismo sistema. */
export const OFICIOS: Oficio[] = [
  {
    empresaId: "carla", que: "Puericultora",
    motivos: [{ nombre: "Primera consulta", dura: 1 }, { nombre: "Seguimiento", dura: 1 }, { nombre: "Prenatal", dura: 1 }],
    lugares: ["consultorio", "video", "domicilio"],
    pregunta: "Contanos cómo vienen", ayuda: "Cómo fue el parto, cuántas veces come y si te duele.",
    permiso: "Autorizo a Carla Méndez a guardar mis datos de salud y los de mi bebé para atendernos.",
  },
  {
    empresaId: "nacar", que: "Estudio de uñas",
    motivos: [{ nombre: "Semipermanente", dura: 1 }, { nombre: "Esculpidas", dura: 2 }, { nombre: "Retiro", dura: 0.5 }],
    lugares: ["consultorio"],
    pregunta: "Contanos qué te querés hacer", ayuda: "Un color, un largo o el link de una foto que te guste.",
    permiso: "Autorizo a Estudio Nácar a guardar mis datos y mis alergias para atenderme.",
  },
];

const turno = (id: string, empresaId: string, fichaId: string, dia: number, hora: number, dura: number, motivo: string, lugar: Turno["lugar"], estado: Turno["estado"]): Turno => ({ id, empresaId, fichaId, dia, hora, dura, motivo, lugar, estado });

export const TURNOS: Turno[] = [
  turno("t1", "carla", "paula", 0, 10, 1, "Seguimiento", "consultorio", "atendido"),
  turno("t2", "carla", "rocio", 0, 11.5, 1, "Seguimiento", "video", "atendido"),
  turno("t3", "carla", "ines", 0, 15, 1, "Primera consulta", "domicilio", "atendido"),
  turno("t4", "carla", "lucia", 1, 9.5, 1, "Primera consulta", "consultorio", "atendido"),
  turno("t5", "carla", "ana", 1, 14, 1, "Prenatal", "video", "atendido"),
  turno("t6", "carla", "vera", 2, 9, 1, "Seguimiento", "consultorio", "atendido"),
  turno("t7", "carla", "flor", 2, 11, 1, "Seguimiento", "consultorio", "atendido"),
  turno("t8", "carla", "mora", 2, 16, 1, "Seguimiento", "domicilio", "atendido"),
  turno("t9", "carla", "sofia", 3, 10, 1, "Seguimiento", "consultorio", "confirmado"),
  turno("t10", "carla", "julieta", 3, 11.5, 1, "Primera consulta", "video", "confirmado"),
  turno("t11", "carla", "marina", 3, 14, 1, "Prenatal", "domicilio", "confirmado"),
  turno("t12", "carla", "carola", 5, 10, 1, "Seguimiento", "consultorio", "pedido"),
  turno("n1", "nacar", "abril", 2, 10, 2, "Esculpidas", "consultorio", "atendido"),
  turno("n2", "nacar", "renata", 3, 9.5, 1, "Semipermanente", "consultorio", "confirmado"),
  turno("n3", "nacar", "delfina", 3, 11, 2, "Esculpidas", "consultorio", "confirmado"),
  turno("n4", "nacar", "abril", 5, 11, 1, "Semipermanente", "consultorio", "pedido"),
];

const f = (id: string, empresaId: string, nombre: string, detalle: string, firmo = "Hace 3 semanas", mas: Partial<Ficha> = {}): Ficha => ({ id, empresaId, nombre, detalle, telefono: "11 5555 0100", firmo, tener: [], notas: [], ...mas });

export const FICHAS: Ficha[] = [
  f("sofia", "carla", "Sofía Peralta", "Olivia, 7 semanas", "Ayer, 22:10", {
    tener: [{ texto: "Dolor al prenderse", detalle: "Lo contó Sofía al sacar el turno" }, { texto: "Hipotiroidismo", detalle: "Medicada. Último control, 2 de diciembre" }, { texto: "Cesárea, 38 semanas", detalle: "Bajada de leche al día 4" }],
    notas: [{ cuando: "10 dic", texto: "Come 8 veces por día. Probamos la posición rugby del lado izquierdo." }, { cuando: "17 nov", texto: "Recuperó el peso de nacimiento a los 12 días." }],
    medida: { nombre: "Peso", unidad: "g", puntos: [{ cuando: "5 nov", valor: 3250 }, { cuando: "8 nov", valor: 3020 }, { cuando: "13 nov", valor: 3180 }, { cuando: "17 nov", valor: 3310 }, { cuando: "26 nov", valor: 3620 }, { cuando: "10 dic", valor: 4110 }, { cuando: "24 dic", valor: 4580 }] },
  }),
  f("julieta", "carla", "Julieta Sosa", "Benja, 12 días", "", { tener: [{ texto: "Primera vez", detalle: "Llega recomendada por su pediatra" }] }),
  f("marina", "carla", "Marina Luna", "Embarazo, semana 34"),
  f("carola", "carla", "Carola Ibáñez", "Tomás, 3 meses", "Hoy, 8:15", { notas: [{ cuando: "26 nov", texto: "Control en un mes. Vuelve al trabajo en enero." }] }),
  f("paula", "carla", "Paula Vega", "Juana, 5 meses"),
  f("rocio", "carla", "Rocío Paz", "Milo, 2 meses"),
  f("ines", "carla", "Inés Gallo", "Teo, 3 semanas"),
  f("lucia", "carla", "Lucía Ferro", "Emma, 9 días"),
  f("ana", "carla", "Ana Ruiz", "Embarazo, semana 30"),
  f("vera", "carla", "Vera Quiroga", "León, 4 meses"),
  f("flor", "carla", "Flor Medina", "Pía, 6 semanas"),
  f("mora", "carla", "Mora Díaz", "Lola, 7 meses"),
  f("abril", "nacar", "Abril Costa", "Cada tres semanas", "Hace 2 meses", { tener: [{ texto: "Alergia al látex", detalle: "Usar guantes de nitrilo" }], notas: [{ cuando: "23 dic", texto: "Esculpidas cortas, tono nude. Quedó en volver el sábado." }] }),
  f("renata", "nacar", "Renata Gil", "Primera vez", ""),
  f("delfina", "nacar", "Delfina Rey", "Una vez por mes", "Hace 5 meses", { notas: [{ cuando: "28 nov", texto: "Almendra, rojo oscuro. Pidió el mismo turno para Navidad." }] }),
];
