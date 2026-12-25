export type Lugar = "consultorio" | "video" | "domicilio";
/** pedido: lo sacó la persona desde la página y todavía no se confirmó. */
export type EstadoTurno = "pedido" | "confirmado" | "atendido";

export type Turno = {
  id: string;
  empresaId: string;
  fichaId: string;
  /** Posición en DIAS. */
  dia: number;
  /** 10.5 es 10:30. */
  hora: number;
  /** En horas. */
  dura: number;
  motivo: string;
  lugar: Lugar;
  estado: EstadoTurno;
};

export type Ficha = {
  id: string;
  empresaId: string;
  nombre: string;
  /** Lo que ayuda a ubicarla de un vistazo. */
  detalle: string;
  telefono: string;
  /** Vacío si todavía no firmó. */
  firmo: string;
  tener: { texto: string; detalle: string }[];
  notas: { cuando: string; texto: string }[];
  /** Lo que se mide en cada especialidad: peso, zona, rango. Si no se mide nada, no aparece. */
  medida?: { nombre: string; unidad: string; puntos: { cuando: string; valor: number }[] };
};

/** Cómo atiende cada empresa. Lo que cambia entre una puericultora y un estudio de uñas está acá, no en el código. */
export type Oficio = { empresaId: string; que: string; motivos: { nombre: string; dura: number }[]; lugares: Lugar[]; pregunta: string; ayuda: string; permiso: string };
