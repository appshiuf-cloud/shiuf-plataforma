/**
 * Variantes de diseño para elegir mirando. Cada grupo es un atributo data-* en la página y se dibuja en diseno/variantes.css.
 * Cuando Fede elija, lo elegido queda en INICIAL, y se borran el probador y las opciones que sobran.
 */
export const GRUPOS = {
  fondo: { nombre: "Fondo", opciones: { dia: "Cielo de la web", atardecer: "Atardecer", crema: "Crema" } },
  menu: { nombre: "Menú", opciones: { capsula: "Cápsula", panel: "Al costado", riel: "Riel" } },
  boton: { nombre: "Botones", opciones: { esmalte: "Esmalte", plano: "Plano", cristal: "Cristal", perla: "Perla" } },
  tono: { nombre: "Color de los botones", opciones: { tinta: "Negro", violeta: "Violeta", azul: "Azul", agua: "Agua", celeste: "Celeste" } },
  ficha: { nombre: "Fichas", opciones: { cristal: "Cristal", porcelana: "Porcelana", papel: "Papel" } },
  campo: { nombre: "Búsqueda y filtros", opciones: { hundido: "Hundidos", cristal: "Cristal" } },
  etiqueta: { nombre: "Etiquetas", opciones: { cristal: "Cristal", esmalte: "Esmalte", punto: "Solo punto" } },
  grafico: { nombre: "Gráficos", opciones: { tinta: "Tinta", violeta: "Violeta", cristal: "Cristal" } },
} as const;

type Grupos = typeof GRUPOS;
export type Grupo = keyof Grupos;
export type Eleccion = { [G in Grupo]: keyof Grupos[G]["opciones"] };

/** El formato de shiuf-web/mayorista: cielo, cápsula de vidrio, campos hundidos y el botón negro que eligió Fede. */
export const INICIAL: Eleccion = { fondo: "dia", menu: "capsula", boton: "esmalte", tono: "tinta", ficha: "cristal", campo: "hundido", etiqueta: "cristal", grafico: "tinta" };

export const COMBINACIONES: { nombre: string; eleccion: Eleccion }[] = [
  { nombre: "Como la web", eleccion: INICIAL },
  { nombre: "Con botón violeta", eleccion: { ...INICIAL, tono: "violeta" } },
  { nombre: "Menú al costado", eleccion: { ...INICIAL, menu: "panel" } },
  { nombre: "Atardecer", eleccion: { ...INICIAL, fondo: "atardecer", grafico: "violeta" } },
  { nombre: "Crema", eleccion: { ...INICIAL, fondo: "crema", ficha: "porcelana" } },
];

export const GRUPOS_EN_ORDEN = Object.keys(GRUPOS) as Grupo[];

/** Lo guardado puede ser de una versión con otras opciones: lo que no existe vuelve a lo inicial. */
export function completar(guardado: Partial<Record<Grupo, string>>): Eleccion {
  return Object.fromEntries(GRUPOS_EN_ORDEN.map((g) => [g, guardado[g] && guardado[g] in GRUPOS[g].opciones ? guardado[g] : INICIAL[g]])) as Eleccion;
}
