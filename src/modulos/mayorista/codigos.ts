/** Dígito verificador de un EAN-13, a partir de los doce primeros. */
export function verificador(doce: string): number {
  const suma = [...doce].reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0);
  return (10 - (suma % 10)) % 10;
}

/** Acepta EAN-13, UPC-A (12) y EAN-8. Todos usan la misma cuenta, alineada a la derecha. */
export function codigoValido(codigo: string): boolean {
  if (!/^(\d{8}|\d{12}|\d{13})$/.test(codigo)) return false;
  const trece = codigo.padStart(13, "0");
  return verificador(trece.slice(0, 12)) === Number(trece[12]);
}

/** Código propio para productos sin código de fábrica. Los que empiezan con 20 están reservados para uso interno. */
export function codigoPropio(numero: number): string {
  const doce = `20${String(numero).padStart(10, "0").slice(-10)}`;
  return doce + verificador(doce);
}

const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const PARIDAD = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
const invertir = (s: string) => s.replace(/[01]/g, (b) => (b === "0" ? "1" : "0"));
const alReves = (s: string) => [...s].reverse().join("");

/** Las 95 barras de un EAN-13 como texto de unos y ceros. */
export function barrasDe(codigo: string): string {
  const trece = codigo.padStart(13, "0");
  const paridad = PARIDAD[Number(trece[0])];
  const izquierda = [...trece.slice(1, 7)].map((d, i) => (paridad[i] === "L" ? L[Number(d)] : alReves(invertir(L[Number(d)]))));
  const derecha = [...trece.slice(7)].map((d) => invertir(L[Number(d)]));
  return `101${izquierda.join("")}01010${derecha.join("")}101`;
}
