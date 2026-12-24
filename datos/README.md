# Base de datos

Postgres en Supabase, una sola base para todas las empresas. **Todavía no está creada**: acá están las migraciones, probadas contra un Postgres en memoria (`npm test`). No hace falta instalar nada.

## Cómo se separan las empresas

- Toda tabla lleva `empresa_id` y tiene permisos por fila (RLS). El navegador nunca decide qué puede ver.
- Las tablas hijas apuntan a `(empresa_id, id)`: la base rechaza un costo, un renglón o una publicación que mezcle dos empresas.
- Nada queda abierto por defecto. Cada tabla, columna y función se habilita a mano al final de su bloque.
- `privado` es un esquema interno. No sumarlo a los esquemas publicados de Supabase.

| Quién | Qué ve |
|---|---|
| Sin entrar | Nombre y color de la tienda (`tienda`) |
| Quien compra | Su lista (`mi_lista`), su ficha (`mi_ficha`) y sus pedidos. Nunca costos, notas internas ni otros clientes |
| Vendedor | Productos, clientes y pedidos. No ve costos ni alertas |
| Encargado | Suma costos, productos, clientes y alertas |
| Dueño | Todo lo de su empresa, el equipo, las conexiones y el registro de cambios |

Los módulos contratados y la dirección de cada empresa los cambia SHIUF con la clave de servicio.

## Lo que se hace con funciones

El stock, el número, el estado y los precios de un pedido no se escriben directo. `crear_pedido` toma el precio de la base, descuenta stock y numera en un solo paso: si algo falla, no queda nada. Con la misma `clave`, un pedido enviado dos veces se guarda una. También `editar_pedido`, `mover_pedido`, `controlar_pedido` y `poner_stock`.

`tomar_accesos` se llama después de entrar: une la cuenta con las empresas que ya tenían cargado ese mail.

## Cambiar algo

1. Archivo nuevo en `migraciones/`, con el número siguiente. Nunca editar una ya aplicada en Supabase.
2. Tabla nueva: `empresa_id`, RLS, políticas, `grant` y clave `(empresa_id, id)`. Las pruebas de `permisos.test.ts` la recorren sola, pero hay que cargarle una fila por empresa en el `before`.
3. `npm test`.

## Falta

- Crear el proyecto de Supabase y aplicar las migraciones.
- Ingreso con código por mail y cambiar `estado.tsx` de cada módulo para leer de acá en vez del navegador.
- Que las pantallas escondan lo que el rol no puede hacer. Hoy la muestra enseña todo.
- Dónde guardar las fotos y las claves de las conexiones (Storage y Vault). No guardar claves en `conexiones`.
