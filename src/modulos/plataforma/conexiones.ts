import type { NombreIcono } from "../../base/diseno/icono.tsx";

export type TipoConexion = {
  id: string;
  nombre: string;
  grupo: "Tiendas" | "Envíos" | "Facturas y cobros" | "Mensajes y planillas";
  color: string;
  icono: NombreIcono;
  para: string;
  /** Lo que SHIUF le manda. Cada dato se prende o apaga. */
  envia: string[];
  /** Lo que llega a SHIUF. */
  recibe: string[];
  /** Hay stock de los dos lados: hay que elegir quién manda. */
  stock?: boolean;
  /** Todavía no se puede conectar. */
  pronto?: boolean;
  /** Condición que conviene saber antes. */
  nota?: string;
};

/** Catálogo de conexiones. Para sumar una: su renglón acá y, en el paso 2, su conector en el servidor. */
export const CONEXIONES: TipoConexion[] = [
  { id: "wix", nombre: "Wix", grupo: "Tiendas", color: "#262630", icono: "tienda", para: "Tu tienda online con los mismos productos, precios y stock.", envia: ["Precio", "Stock", "Fotos", "Descripción", "Productos nuevos"], recibe: ["Pedidos de la tienda", "Clientes"], stock: true },
  { id: "tiendanube", nombre: "Tiendanube", grupo: "Tiendas", color: "#1566b0", icono: "tienda", para: "Una sola carga para tu tienda y tu lista mayorista.", envia: ["Precio", "Stock", "Fotos", "Descripción"], recibe: ["Pedidos de la tienda"], stock: true },
  { id: "shopify", nombre: "Shopify", grupo: "Tiendas", color: "#2e6b2e", icono: "tienda", para: "Una sola carga para tu tienda y tu lista mayorista.", envia: ["Precio", "Stock", "Fotos", "Descripción"], recibe: ["Pedidos de la tienda"], stock: true },
  { id: "ml", nombre: "Mercado Libre", grupo: "Tiendas", color: "#8a5a00", icono: "etiqueta", para: "Publicaciones con tu precio y stock al día.", envia: ["Precio", "Stock", "Fotos"], recibe: ["Ventas", "Preguntas"], stock: true, nota: "Hace falta una cuenta de vendedor y que Mercado Libre apruebe la aplicación." },
  { id: "andreani", nombre: "Andreani", grupo: "Envíos", color: "#a8321f", icono: "envio", para: "Cotizar, hacer la etiqueta y seguir el envío desde el pedido.", envia: ["Dirección del cliente", "Peso y medidas"], recibe: ["Costo del envío", "Número de seguimiento"], nota: "Hace falta una cuenta de empresa en Andreani." },
  { id: "facturas", nombre: "SHIUF Facturas", grupo: "Facturas y cobros", color: "#1130bd", icono: "factura", para: "Factura electrónica de ARCA con los datos del pedido.", envia: ["Datos del cliente", "Total del pedido"], recibe: ["Factura con CAE", "PDF para el cliente"], nota: "Hace falta el certificado de ARCA de tu empresa. Te ayudamos a hacerlo." },
  { id: "mercadopago", nombre: "Mercado Pago", grupo: "Facturas y cobros", color: "#0b5c6c", icono: "pago", para: "Link de pago en cada pedido, que se marca solo al cobrar.", envia: ["Total del pedido"], recibe: ["Aviso de pago"] },
  { id: "sheets", nombre: "Google Sheets", grupo: "Mensajes y planillas", color: "#17603a", icono: "excel", para: "Tu lista en una planilla que se actualiza sola.", envia: ["Productos", "Precio", "Stock"], recibe: ["Cambios de precio"] },
  { id: "whatsapp", nombre: "WhatsApp", grupo: "Mensajes y planillas", color: "#17603a", icono: "mensaje", para: "Avisos de pedido y respuestas a tus clientes.", envia: [], recibe: [], pronto: true },
  { id: "mail", nombre: "Mail", grupo: "Mensajes y planillas", color: "#5b3ad8", icono: "mail", para: "Avisos de pedido y novedades a tus clientes.", envia: [], recibe: [], pronto: true },
];

export const GRUPOS = [...new Set(CONEXIONES.map((c) => c.grupo))];
