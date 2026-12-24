"use client";

import type { ReactNode } from "react";
import { ProveedorAvisos } from "@/base/diseno/aviso.tsx";
import { ProveedorTextos } from "@/base/idioma.tsx";
import { ProveedorSesion } from "@/base/sesion.tsx";
import { ProveedorMayorista } from "@/modulos/mayorista/estado.tsx";
import { ProveedorPrecios } from "@/modulos/precios/estado.tsx";
import { INGLES } from "./ingles.ts";

export function Proveedores({ children }: { children: ReactNode }) {
  return (
    <ProveedorTextos ingles={INGLES}>
      <ProveedorAvisos>
        <ProveedorSesion>
          <ProveedorMayorista>
            <ProveedorPrecios>{children}</ProveedorPrecios>
          </ProveedorMayorista>
        </ProveedorSesion>
      </ProveedorAvisos>
    </ProveedorTextos>
  );
}
