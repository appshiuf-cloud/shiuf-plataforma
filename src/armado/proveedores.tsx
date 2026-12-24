"use client";

import type { ReactNode } from "react";
import { ProveedorSesion } from "@/base/sesion.tsx";
import { ProveedorMayorista } from "@/modulos/mayorista/estado.tsx";
import { ProveedorPrecios } from "@/modulos/precios/estado.tsx";

export function Proveedores({ children }: { children: ReactNode }) {
  return (
    <ProveedorSesion>
      <ProveedorMayorista>
        <ProveedorPrecios>{children}</ProveedorPrecios>
      </ProveedorMayorista>
    </ProveedorSesion>
  );
}
