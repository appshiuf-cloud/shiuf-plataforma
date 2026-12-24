import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Proveedores } from "@/armado/proveedores.tsx";
import { TEMA_AL_CARGAR } from "@/base/tema-inicial.ts";
import "@/base/diseno/estilos.css";

export const metadata: Metadata = {
  title: "SHIUF",
  description: "Pedidos, clientes y precios de tu negocio en un solo lugar.",
  robots: { index: false, follow: false },
  icons: { icon: "/marca/estrella.svg" },
};

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f4f2ee" }, { media: "(prefers-color-scheme: dark)", color: "#121215" }] };

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: TEMA_AL_CARGAR }} />
        <Proveedores>{children}</Proveedores>
      </body>
    </html>
  );
}
