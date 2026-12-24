import { barrasDe, codigoValido } from "./codigos.ts";

/** El código de barras dibujado, listo para imprimir. Vacío si el código no es válido. */
export function CodigoDeBarras({ codigo }: { codigo: string }) {
  if (!codigoValido(codigo) || codigo.length === 8) return null;
  const barras = barrasDe(codigo);
  const guias = (i: number) => i < 3 || (i > 44 && i < 50) || i > 91;
  return (
    <svg className="barras-ean" viewBox="0 0 113 62" role="img" aria-label={codigo}>
      <rect width="113" height="62" fill="#fff" />
      {[...barras].map((b, i) => b === "1" && <rect key={i} x={11 + i} y="4" width="1.02" height={guias(i) ? 48 : 43} fill="#14131c" />)}
      <text x="56.5" y="60" textAnchor="middle" fontSize="8" letterSpacing="1.1" fill="#14131c">{codigo}</text>
    </svg>
  );
}
