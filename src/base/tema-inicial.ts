import { INICIAL } from "./variantes.ts";

export const PREFIJO = "shiuf-muestra-2:";

/** Pone el tema y las variantes antes del primer dibujo, para que no parpadee. Va aparte porque lo usa el servidor. */
export const TEMA_AL_CARGAR = `(function(d){Object.assign(d,${JSON.stringify(INICIAL)});try{var l=function(c){return JSON.parse(localStorage.getItem("${PREFIJO}"+c))};var p=l("preferencias");if(p)d.tema=p.tema;Object.assign(d,l("variantes-2"))}catch(e){}})(document.documentElement.dataset)`;
