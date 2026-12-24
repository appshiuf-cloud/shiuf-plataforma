"use client";

import { useTexto } from "../idioma.tsx";
import { preferencias, type Idioma, type Tema } from "../preferencias.ts";
import { Icono, type NombreIcono } from "./icono.tsx";

const TEMAS: { id: Tema; icono: NombreIcono; texto: string }[] = [
  { id: "claro", icono: "sol", texto: "Claro" },
  { id: "oscuro", icono: "luna", texto: "Oscuro" },
  { id: "auto", icono: "pantalla", texto: "Como el equipo" },
];
const IDIOMAS: { id: Idioma; texto: string }[] = [{ id: "es", texto: "Español" }, { id: "en", texto: "English" }];

/** Tema e idioma. Chico va al pie del menú; grande, con nombres, en Ajustes. */
export function Apariencia({ grande }: { grande?: boolean }) {
  const { t } = useTexto();
  const [valor, cambiar] = preferencias.useValor();
  return (
    <div className={`apariencia ${grande ? "grande" : ""}`}>
      <div role="group" aria-label={t("Tema")}>
        {TEMAS.map((x) => (
          <button key={x.id} type="button" aria-pressed={valor.tema === x.id} aria-label={t(x.texto)} title={t(x.texto)} onClick={() => cambiar((v) => ({ ...v, tema: x.id }))}>
            <Icono nombre={x.icono} tamano={18} />{grande && t(x.texto)}
          </button>
        ))}
      </div>
      <div role="group" aria-label={t("Idioma")}>
        {IDIOMAS.map((x) => (
          <button key={x.id} type="button" lang={x.id} aria-pressed={valor.idioma === x.id} aria-label={x.texto} onClick={() => cambiar((v) => ({ ...v, idioma: x.id }))}>
            {grande ? x.texto : x.id.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
