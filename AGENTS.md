# Plataforma SHIUF: guía para agentes

Una sola app (Next.js 16, React 19, TypeScript) para varias empresas. Cada producto es un módulo: SHIUF Mayorista, SHIUF Precios.
**Hoy es el paso 1: la visual con las funciones andando sobre datos inventados**, que se guardan solo en ese navegador (`base/almacen.ts`). La base ya está escrita y probada en `datos/`, sin conectar todavía a las pantallas. No hay sesión real ni envíos: las conexiones, las facturas y los avisos son simulados y la pantalla lo dice.

## Mapa

| Carpeta | Qué hay |
|---|---|
| `src/base/` | Lo común: tipos, permisos, formatos, idioma, tema, guardado, sesión y diseño (`diseno/`). No conoce a los módulos |
| `src/modulos/<id>/` | Un módulo: `modulo.ts` (nombre y menú), `tipos`, `logica` + prueba, `ejemplo` (datos), `estado` y `pantallas/` |
| `src/armado/` | Une todo: lista de módulos, proveedores, menú, inicio, búsqueda y el diccionario en inglés |
| `src/app/` | Rutas de una línea. Sin lógica |
| `datos/` | La base Postgres (Supabase): tablas, permisos por empresa y funciones. Leer `datos/README.md` antes de tocarla |
| `vista/` | Arma la app en un HTML para recorrerla sin publicar: `npm run vista` |

## Reglas

1. **Un módulo no importa a otro** (lo frena el lint). Lo compartido va en `base`; lo que los junta, en `armado`.
2. **Lo que cambia entre empresas es configuración** (`Empresa` en `base/tipos.ts`), nunca un `if` por cliente.
3. Las reglas de negocio van en `logica.ts`, sin React y con prueba. Las pantallas solo muestran.
4. Enlaces con `Enlace`, nunca `next/link` (lo frena el lint). Links, polling e imágenes: bajo consumo en Vercel.
5. Diseño: **en elección (24/12/2026)**. Lo inicial es lo que pidió Fede: el formato de la página `/mayorista` de shiuf-web, menos lúdico y menos azul. El cielo de la web va detrás de todo el panel (`armado/paisaje.tsx`, `diseno/paisaje.css`, fotos en `public/cielo/`): con nubes de día, tormenta de noche y los techos solo en el inicio de noche. Se mueve apenas al bajar, por CSS, y nunca solo. El color lo pone el cielo: paneles, íconos y gráficos son neutros, y el vidrio de las fichas se tiñe con lo que tiene atrás. Fijo: botón negro con la estrella azul en su disco, y etiquetas con punto o flecha además del color. El botón "Variantes" de la vista prueba otras opciones: `base/variantes.ts` (opciones, combinaciones e inicial), `diseno/variantes.css` (solo variables por `data-*`) y `diseno/probador.tsx`. Cuando Fede elija, su combinación queda fija y se sacan el probador y lo que sobre. Las entradas corren una vez y se apagan con movimiento reducido. Títulos y números firmes (560 o más) y texto secundario con buen contraste sobre el cielo. Los colores salen de `diseno/tema.css` y `variantes.css` con su par claro y oscuro (`light-dark()`). En la tienda manda `--marca`. Manda la marca: `shiuf-brain/02-Agencia/marca/`.
6. Textos en rioplatense, frases cortas, sin jerga ni signos de exclamación. Van siempre por `t("…")` (`useTexto`): el español es la clave y el inglés se suma en `armado/ingles.ts`. Una prueba avisa si falta alguno.
7. Una regla que está en la pantalla y en la base (total, precio en dólares, alerta, roles) tiene una prueba que compara las dos. Si cambia una, cambia la otra.
8. Los datos de ejemplo son inventados. Nunca datos de clientes reales, secretos ni claves.
9. Nada a `main` ni a producción sin el OK de Fede. Todo por rama y PR.

## Sumar un módulo

Carpeta en `src/modulos`, id en `ModuloId`, su línea en `armado/modulos.ts`, su proveedor en `armado/proveedores.tsx`, sus rutas en `src/app/(panel)` y su nombre en `eslint.config.mjs`.

## Antes de entregar

`npm run verificar` (tipos, lint y pruebas) y `npm run build`. Si cambió una pantalla, mirarla en 1360 y 390 px de ancho.
