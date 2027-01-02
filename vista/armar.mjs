// Arma la app entera en un solo HTML navegable, para recorrerla sin publicarla.
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from "node:fs";
import { extname, resolve } from "node:path";
import { build } from "esbuild";

// "node vista/armar.mjs turnos" arma la demo para puericultoras: abre en /demo y no muestra lo interno.
const soloTurnos = process.argv[2] === "turnos";
const salida = soloTurnos ? "turnos.html" : "index.html";
const raiz = resolve(import.meta.dirname, "..");
const TIPOS = { ".svg": "image/svg+xml", ".webp": "image/webp" };
const datosDe = (carpeta) => readdirSync(`${raiz}/public/${carpeta}`)
  .filter((n) => TIPOS[extname(n)])
  .map((n) => [`/${carpeta}/${n}`, `data:${TIPOS[extname(n)]};base64,${readFileSync(`${raiz}/public/${carpeta}/${n}`).toString("base64")}`]);
const marca = [...datosDe("marca"), ...(soloTurnos ? [] : datosDe("cielo")), ...datosDe("vidrio")];
// Las fotos van en una tabla aparte: las rutas quedan cortas en los datos guardados.
const productos = Object.fromEntries(soloTurnos ? [] : datosDe("productos"));

const conImagenes = (texto) => marca.reduce((t, [ruta, dato]) => t.replaceAll(ruta, dato), texto);

const { outputFiles } = await build({
  entryPoints: [`${raiz}/vista/entrada.tsx`],
  outdir: "salida",
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  jsx: "automatic",
  target: "es2022",
  define: { ENTRADA: JSON.stringify(soloTurnos ? "demo" : "ingresar"), "process.env.NODE_ENV": '"production"' },
  alias: { "@": `${raiz}/src`, "next/link": `${raiz}/vista/link.tsx`, "next/navigation": `${raiz}/vista/navegacion.ts`, "react/jsx-runtime": `${raiz}/vista/jsx.ts` },
  loader: { ".woff2": "dataurl" },
  external: ["/marca/*", "/cielo/*", "/vidrio/*"],
});
const de = (ext) => conImagenes(outputFiles.find((a) => a.path.endsWith(ext)).text);

mkdirSync(`${raiz}/vista/salida`, { recursive: true });
writeFileSync(`${raiz}/vista/salida/${salida}`, `<!DOCTYPE html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<title>${soloTurnos ? "SHIUF Turnos para puericultoras, demo" : "SHIUF, vista navegable"}</title>
<meta name="claude:search" content="Muestra navegable de la plataforma SHIUF con datos de ejemplo: panel de inicio, empresas, equipo y ajustes, pedidos, productos, clientes y tienda mayorista, y control de precios con alertas y vendedores.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${de(".css")}</style>
</head>
<body>
<div id="app"></div>
<script>window.FOTOS=${JSON.stringify(productos)}</script>
<script>${de(".js").replaceAll("</script", "<\\/script")}</script>
</body>
</html>
`);
console.log(`Listo: vista/salida/${salida}`);
