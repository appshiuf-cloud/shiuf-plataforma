import { ahora, diaDeSemana, sumarDias } from "./logica.ts";
import type { Ficha, Oficio, Turno } from "./tipos.ts";

/** Datos inventados. Dos oficios distintos sobre el mismo sistema. */
export const OFICIOS: Oficio[] = [
  {
    empresaId: "carla", que: "Puericultora", bebe: true, dias: [1, 2, 3, 4, 5, 6], desde: 9, hasta: 18,
    motivos: [
      { nombre: "Primera consulta de lactancia", dura: 1.5, precio: 45000 },
      { nombre: "Seguimiento", dura: 1, precio: 32000 },
      { nombre: "Control de peso", dura: 0.5, precio: 15000 },
      { nombre: "Prenatal", dura: 1, precio: 35000 },
      { nombre: "Vuelta al trabajo", dura: 1, precio: 35000 },
    ],
    lugares: ["consultorio", "video", "domicilio"],
    pregunta: "Contanos cómo vienen", ayuda: "Cómo fue el parto, cuántas veces come y si te duele.",
    permiso: "Autorizo a {quien} a guardar mis datos de salud y los de mi bebé para atendernos.",
  },
  {
    empresaId: "nacar", que: "Estudio de uñas", bebe: false, dias: [1, 2, 3, 4, 5, 6], desde: 9, hasta: 17,
    motivos: [{ nombre: "Semipermanente", dura: 1, precio: 18000 }, { nombre: "Esculpidas", dura: 2, precio: 32000 }, { nombre: "Retiro", dura: 0.5, precio: 8000 }],
    lugares: ["consultorio"],
    pregunta: "Contanos qué te querés hacer", ayuda: "Un color, un largo o el link de una foto que te guste.",
    permiso: "Autorizo a {quien} a guardar mis datos y mis alergias para atenderme.",
  },
];

/** La muestra se arma alrededor de hoy, salteando domingos: siempre hay turnos para ver. */
export function armarMuestra(hoy: string = ahora().fecha): { turnos: Turno[]; fichas: Ficha[] } {
  const base = diaDeSemana(hoy) === 0 ? sumarDias(hoy, 1) : hoy;
  const habil = (n: number) => {
    let f = base;
    for (let quedan = Math.abs(n); quedan > 0;) { f = sumarDias(f, Math.sign(n)); if (diaDeSemana(f) !== 0) quedan--; }
    return f;
  };
  const hace = (n: number) => sumarDias(base, -n);

  const turno = (id: string, empresaId: string, fichaId: string, dia: number, hora: number, motivo: string, lugar: Turno["lugar"], estado: Turno["estado"], pagado = false): Turno => {
    const m = OFICIOS.find((o) => o.empresaId === empresaId)?.motivos.find((x) => x.nombre === motivo) ?? OFICIOS[0].motivos[1];
    return { id, empresaId, fichaId, fecha: habil(dia), hora, dura: m.dura, precio: m.precio, motivo, lugar, estado, ...(pagado ? { pagado } : {}) };
  };
  const turnos = [
    turno("t1", "carla", "paula", -3, 10, "Seguimiento", "consultorio", "atendido", true),
    turno("t2", "carla", "rocio", -3, 11.5, "Seguimiento", "video", "atendido", true),
    turno("t3", "carla", "ines", -3, 15, "Primera consulta de lactancia", "domicilio", "atendido", true),
    turno("t4", "carla", "lucia", -2, 9.5, "Primera consulta de lactancia", "consultorio", "atendido", true),
    turno("t5", "carla", "ana", -2, 14, "Prenatal", "video", "atendido"),
    turno("t6", "carla", "vera", -1, 9, "Vuelta al trabajo", "consultorio", "atendido", true),
    turno("t7", "carla", "flor", -1, 11, "Control de peso", "consultorio", "atendido", true),
    turno("t8", "carla", "mora", -1, 16, "Seguimiento", "domicilio", "atendido"),
    turno("t9", "carla", "sofia", 0, 10, "Seguimiento", "consultorio", "confirmado"),
    turno("t10", "carla", "julieta", 0, 11.5, "Primera consulta de lactancia", "video", "confirmado"),
    turno("t11", "carla", "marina", 0, 15, "Prenatal", "domicilio", "confirmado"),
    turno("t12", "carla", "lucia", 1, 9.5, "Control de peso", "consultorio", "confirmado"),
    turno("t13", "carla", "carola", 1, 11, "Vuelta al trabajo", "consultorio", "pedido"),
    turno("t14", "carla", "ines", 2, 15, "Seguimiento", "domicilio", "confirmado"),
    turno("t15", "carla", "rocio", 4, 10, "Control de peso", "consultorio", "confirmado"),
    turno("n1", "nacar", "abril", -1, 10, "Esculpidas", "consultorio", "atendido", true),
    turno("n2", "nacar", "renata", 0, 9.5, "Semipermanente", "consultorio", "confirmado"),
    turno("n3", "nacar", "delfina", 0, 11, "Esculpidas", "consultorio", "confirmado"),
    turno("n4", "nacar", "abril", 2, 11, "Semipermanente", "consultorio", "pedido"),
  ];

  const f = (id: string, empresaId: string, nombre: string, mas: Partial<Ficha> = {}): Ficha => ({ id, empresaId, nombre, detalle: "", telefono: "11 5555 0100", firmo: "Hace 3 semanas", tener: [], notas: [], ...mas });
  const bebe = (nombre: string, dias: number) => ({ nombre, nacio: hace(dias) });
  const peso = (...puntos: [number, number][]): Ficha["medida"] => ({ nombre: "Peso", unidad: "g", puntos: puntos.map(([d, valor]) => ({ fecha: hace(d), valor })) });
  const fichas = [
    f("sofia", "carla", "Sofía Peralta", {
      bebe: bebe("Olivia", 49), firmo: "Ayer, 22:10",
      tener: [{ texto: "Dolor al prenderse", detalle: "Lo contó Sofía al sacar el turno" }, { texto: "Cesárea, 38 semanas", detalle: "Bajada de leche al día 4" }],
      notas: [{ fecha: hace(14), texto: "Come 8 veces por día. Probamos la posición rugby del lado izquierdo.", plan: "Seguir con la posición rugby del lado izquierdo y anotar las tomas tres días antes del próximo turno." }, { fecha: hace(37), texto: "Recuperó el peso de nacimiento a los 12 días." }],
      medida: peso([49, 3250], [46, 3020], [41, 3180], [37, 3310], [28, 3620], [14, 4110]),
    }),
    f("julieta", "carla", "Julieta Sosa", { bebe: bebe("Benja", 12), firmo: "", tener: [{ texto: "Primera vez", detalle: "Llega recomendada por su pediatra" }] }),
    f("marina", "carla", "Marina Luna", { bebe: bebe("Bebé en camino", -41) }),
    f("carola", "carla", "Carola Ibáñez", { bebe: bebe("Tomás", 95), firmo: "Hoy, 8:15", notas: [{ fecha: hace(36), texto: "Control en un mes. Vuelve al trabajo pronto." }], medida: peso([95, 3400], [66, 4700], [36, 5650]) }),
    f("paula", "carla", "Paula Vega", { bebe: bebe("Juana", 155) }),
    f("rocio", "carla", "Rocío Paz", { bebe: bebe("Milo", 61), medida: peso([61, 3100], [40, 3750], [18, 4480]) }),
    f("ines", "carla", "Inés Gallo", { bebe: bebe("Teo", 22), medida: peso([22, 3550], [18, 3290], [4, 3610]) }),
    f("lucia", "carla", "Lucía Ferro", { bebe: bebe("Emma", 9), medida: peso([9, 2980], [3, 2840]) }),
    f("ana", "carla", "Ana Ruiz", { bebe: bebe("Bebé en camino", -68) }),
    f("vera", "carla", "Vera Quiroga", { bebe: bebe("León", 128) }),
    f("flor", "carla", "Flor Medina", { bebe: bebe("Pía", 43), medida: peso([43, 3300], [22, 3900], [2, 4620]) }),
    f("mora", "carla", "Mora Díaz", { bebe: bebe("Lola", 214) }),
    f("abril", "nacar", "Abril Costa", { detalle: "Cada tres semanas", firmo: "Hace 2 meses", tener: [{ texto: "Alergia al látex", detalle: "Usar guantes de nitrilo" }], notas: [{ fecha: habil(-1), texto: "Esculpidas cortas, tono nude. Quedó en volver esta semana." }] }),
    f("renata", "nacar", "Renata Gil", { detalle: "Primera vez", firmo: "" }),
    f("delfina", "nacar", "Delfina Rey", { detalle: "Una vez por mes", firmo: "Hace 5 meses", notas: [{ fecha: hace(26), texto: "Almendra, rojo oscuro." }] }),
  ];
  return { turnos, fichas };
}

export const { turnos: TURNOS, fichas: FICHAS } = armarMuestra();
