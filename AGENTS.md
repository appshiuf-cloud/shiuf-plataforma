# Plataforma SHIUF: guía para agentes

Una sola app (Next.js 16, React 19, TypeScript) para varias empresas. Cada producto es un módulo: SHIUF Mayorista, SHIUF Precios.
**Hoy es el paso 1: solo la visual, con datos inventados en memoria.** No hay base, ni sesión real, ni envíos.

## Mapa

| Carpeta | Qué hay |
|---|---|
| `src/base/` | Lo común: tipos, permisos, formatos, sesión y diseño (`diseno/`). No conoce a los módulos |
| `src/modulos/<id>/` | Un módulo: `modulo.ts` (nombre y menú), `tipos`, `logica` + prueba, `ejemplo` (datos), `estado` y `pantallas/` |
| `src/armado/` | Une todo: lista de módulos, proveedores, menú e inicio |
| `src/app/` | Rutas de una línea. Sin lógica |
| `vista/` | Arma la app en un HTML para recorrerla sin publicar: `npm run vista` |

## Reglas

1. **Un módulo no importa a otro** (lo frena el lint). Lo compartido va en `base`; lo que los junta, en `armado`.
2. **Lo que cambia entre empresas es configuración** (`Empresa` en `base/tipos.ts`), nunca un `if` por cliente.
3. Las reglas de negocio van en `logica.ts`, sin React y con prueba. Las pantallas solo muestran.
4. Enlaces con `Enlace`, nunca `next/link` (lo frena el lint). Links, polling e imágenes: bajo consumo en Vercel.
5. Marca: manda `shiuf-brain/02-Agencia/marca/`. Cielo, cristal y vidrio solo en ingreso e inicio. En la tienda manda `--marca`.
6. Textos en rioplatense, frases cortas, sin jerga ni signos de exclamación.
7. Los datos de ejemplo son inventados. Nunca datos de clientes reales, secretos ni claves.
8. Nada a `main` ni a producción sin el OK de Fede. Todo por rama y PR.

## Sumar un módulo

Carpeta en `src/modulos`, id en `ModuloId`, su línea en `armado/modulos.ts`, su proveedor en `armado/proveedores.tsx`, sus rutas en `src/app/(panel)` y su nombre en `eslint.config.mjs`.

## Antes de entregar

`npm run verificar` (tipos, lint y pruebas) y `npm run build`. Si cambió una pantalla, mirarla en 1360 y 390 px de ancho.
