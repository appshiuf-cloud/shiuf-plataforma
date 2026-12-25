"use client";

import type { ReactNode } from "react";
import { ProveedorAvisos } from "@/base/diseno/aviso.tsx";
import { Variantes } from "@/base/diseno/probador.tsx";
import { ProveedorTextos } from "@/base/idioma.tsx";
import { ProveedorSesion } from "@/base/sesion.tsx";
import { ProveedorMayorista } from "@/modulos/mayorista/estado.tsx";
import { ProveedorPrecios } from "@/modulos/precios/estado.tsx";
import { ProveedorTurnos } from "@/modulos/turnos/estado.tsx";
import { INGLES } from "./ingles.ts";

export function Proveedores({ children }: { children: ReactNode }) {
  return (
    <ProveedorTextos ingles={INGLES}>
      <Variantes />
      <ProveedorAvisos>
        <ProveedorSesion>
          <ProveedorMayorista>
            <ProveedorPrecios>
              <ProveedorTurnos>{children}</ProveedorTurnos>
            </ProveedorPrecios>
          </ProveedorMayorista>
        </ProveedorSesion>
      </ProveedorAvisos>
    </ProveedorTextos>
  );
}
