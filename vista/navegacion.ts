import { useMemo, useSyncExternalStore } from "react";

/** Los artefactos solo aceptan #nombre: la ruta /precios/alertas viaja como #precios--alertas. */
export const aHash = (ruta: string) => `#${ruta.replace(/^\//, "").replaceAll("/", "--")}`;
declare const ENTRADA: string;
const aRuta = () => `/${location.hash.slice(1).replaceAll("--", "/") || ENTRADA}`;

function escuchar(avisar: () => void) {
  addEventListener("hashchange", avisar);
  return () => removeEventListener("hashchange", avisar);
}

export const usePathname = () => useSyncExternalStore(escuchar, aRuta);
export const useRouter = () => useMemo(() => ({ push: (ruta: string) => { location.hash = aHash(ruta); } }), []);
