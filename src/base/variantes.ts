/**
 * Variantes de diseño para elegir mirando. Cada grupo es un atributo data-* en la página y se dibuja en diseno/variantes.css.
 * Cuando Fede elija, lo elegido queda en INICIAL, y se borran el probador y las opciones que sobran.
 */
export const GRUPOS = {
  fondo: { nombre: "Fondo", opciones: { crema: "Crema", cielo: "Crema con cielo", amanecer: "Amanecer", perla: "Perla" } },
  menu: { nombre: "Menú", opciones: { bandejas: "Bandejas", noche: "Noche", riel: "Riel", capsula: "Cápsula", orbita: "Órbita" } },
  boton: { nombre: "Botones", opciones: { esmalte: "Esmalte", plano: "Plano", cristal: "Cristal", perla: "Perla" } },
  tono: { nombre: "Color de los botones", opciones: { tinta: "Negro", azul: "Azul", violeta: "Violeta", agua: "Agua", celeste: "Celeste" } },
  ficha: { nombre: "Fichas", opciones: { relieve: "Relieve", papel: "Papel", cristal: "Cristal", cielo: "Con cielo" } },
  campo: { nombre: "Búsqueda y filtros", opciones: { hundido: "Hundidos", plano: "Planos", cristal: "Cristal" } },
  etiqueta: { nombre: "Etiquetas", opciones: { cristal: "Cristal", esmalte: "Esmalte", punto: "Solo punto" } },
  grafico: { nombre: "Gráficos", opciones: { cristal: "Cristal", azul: "Azul", violeta: "Violeta", agua: "Agua" } },
} as const;

type Grupos = typeof GRUPOS;
export type Grupo = keyof Grupos;
export type Eleccion = { [G in Grupo]: keyof Grupos[G]["opciones"] };

/** Crema con los botones y la búsqueda de la primera versión. */
export const INICIAL: Eleccion = { fondo: "crema", menu: "bandejas", boton: "esmalte", tono: "tinta", ficha: "relieve", campo: "hundido", etiqueta: "cristal", grafico: "cristal" };

export const COMBINACIONES: { nombre: string; eleccion: Eleccion }[] = [
  { nombre: "Primera versión", eleccion: INICIAL },
  { nombre: "Crema y noche", eleccion: { ...INICIAL, menu: "noche", ficha: "papel" } },
  { nombre: "Todo cristal", eleccion: { fondo: "amanecer", menu: "capsula", boton: "cristal", tono: "azul", ficha: "cristal", campo: "cristal", etiqueta: "cristal", grafico: "cristal" } },
  { nombre: "Violeta", eleccion: { fondo: "perla", menu: "riel", boton: "esmalte", tono: "violeta", ficha: "cielo", campo: "hundido", etiqueta: "cristal", grafico: "violeta" } },
  { nombre: "La anterior", eleccion: { fondo: "cielo", menu: "orbita", boton: "plano", tono: "tinta", ficha: "papel", campo: "plano", etiqueta: "punto", grafico: "azul" } },
];

export const GRUPOS_EN_ORDEN = Object.keys(GRUPOS) as Grupo[];

/** Lo guardado puede ser de una versión con otras opciones: lo que no existe vuelve a lo inicial. */
export function completar(guardado: Partial<Record<Grupo, string>>): Eleccion {
  return Object.fromEntries(GRUPOS_EN_ORDEN.map((g) => [g, guardado[g] && guardado[g] in GRUPOS[g].opciones ? guardado[g] : INICIAL[g]])) as Eleccion;
}
