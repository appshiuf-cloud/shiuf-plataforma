export const PREFIJO = "shiuf-muestra-2:";

/** Pone el tema antes del primer dibujo, para que no parpadee en claro. Va aparte porque lo usa el servidor. */
export const TEMA_AL_CARGAR = `try{var p=JSON.parse(localStorage.getItem("${PREFIJO}preferencias"));if(p)document.documentElement.dataset.tema=p.tema}catch(e){}`;
