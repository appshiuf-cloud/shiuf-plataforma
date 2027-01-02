export type Lugar = "consultorio" | "video" | "domicilio";
/** pedido: lo sacó la persona desde la página y todavía no se confirmó. */
export type EstadoTurno = "pedido" | "confirmado" | "atendido";

export type Turno = {
  id: string;
  empresaId: string;
  fichaId: string;
  /** "2027-01-04" */
  fecha: string;
  /** 10.5 es 10:30. */
  hora: number;
  /** En horas. */
  dura: number;
  motivo: string;
  lugar: Lugar;
  estado: EstadoTurno;
  /** En pesos. El precio queda en el turno: si después cambia la lista, este no. */
  precio: number;
  pagado?: boolean;
};

export type Nota = { fecha: string; texto: string; /** Lo que acordaron para la casa. Es lo único que se comparte. */ plan?: string };
export type Punto = { fecha: string; valor: number };

export type Ficha = {
  id: string;
  empresaId: string;
  nombre: string;
  /** Lo que ayuda a ubicarla de un vistazo. Con bebé, se arma solo con su nombre y su edad. */
  detalle: string;
  bebe?: { nombre: string; /** Nacimiento o fecha probable de parto. */ nacio: string };
  telefono: string;
  /** Vacío si todavía no firmó. */
  firmo: string;
  /** El trazo de la firma, como camino de SVG de 560 x 150. */
  firma?: string;
  tener: { texto: string; detalle: string }[];
  /** De la más nueva a la más vieja. */
  notas: Nota[];
  /** Lo que se mide en cada especialidad. Si no se mide nada, no aparece. */
  medida?: { nombre: string; unidad: string; puntos: Punto[] };
};

export type Motivo = { nombre: string; dura: number; precio: number };

/** Cómo atiende cada empresa. Lo que cambia entre una puericultora y un estudio de uñas está acá, no en el código. */
export type Oficio = {
  empresaId: string;
  que: string;
  motivos: Motivo[];
  lugares: Lugar[];
  /** 0 es domingo. */
  dias: number[];
  desde: number;
  hasta: number;
  /** Si cada ficha lleva bebé y peso. */
  bebe: boolean;
  pregunta: string;
  ayuda: string;
  permiso: string;
};
