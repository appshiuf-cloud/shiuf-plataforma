import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const enlace = { name: "next/link", message: "Usá Enlace: next/link precarga cada enlace visible y gasta pedidos." };
const modulos = ["mayorista", "precios", "turnos", "plataforma"];

const config = [
  { ignores: [".next/**", "vista/salida/**", "next-env.d.ts"] },
  ...next,
  ...typescript,
  { rules: { "@next/next/no-img-element": "off" } },
  { files: ["src/**/*.{ts,tsx}"], ignores: ["src/base/diseno/enlace.tsx"], rules: { "no-restricted-imports": ["error", { paths: [enlace] }] } },
  { files: ["src/base/**"], ignores: ["src/base/diseno/enlace.tsx"], rules: { "no-restricted-imports": ["error", { paths: [enlace], patterns: [{ group: ["**/modulos/*/**", "**/armado/**"], message: "La base no conoce a los módulos." }] }] } },
  ...modulos.map((m) => ({
    files: [`src/modulos/${m}/**`],
    rules: {
      "no-restricted-imports": ["error", {
        paths: [enlace],
        patterns: [{ group: [...modulos.filter((x) => x !== m).map((x) => `**/modulos/${x}/**`), "**/armado/**"], message: "Un módulo no usa a otro: lo compartido va en src/base." }],
      }],
    },
  })),
];

export default config;
