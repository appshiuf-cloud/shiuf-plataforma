import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Proveedores } from "@/armado/proveedores.tsx";
import "@/base/diseno/estilos.css";

export const metadata: Metadata = {
  title: "SHIUF",
  description: "Pedidos, clientes y precios de tu negocio en un solo lugar.",
  robots: { index: false, follow: false },
  icons: { icon: "/marca/estrella.svg" },
};

export const viewport: Viewport = { themeColor: "#e7e1d7" };

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR">
      <body>
        <Proveedores>{children}</Proveedores>
      </body>
    </html>
  );
}
