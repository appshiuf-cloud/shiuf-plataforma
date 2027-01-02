"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const nada = () => () => {};

/** Lo que depende de qué día es hoy se dibuja recién en el navegador: el servidor puede estar en otra fecha. */
export function EnNavegador({ children }: { children: ReactNode }) {
  return useSyncExternalStore(nada, () => true, () => false) ? children : null;
}
