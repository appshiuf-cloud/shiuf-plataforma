"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/** Precarga recién con hover, toque o foco. No usar next/link directo: gasta requests por cada link visible. */
export function Enlace({ onMouseEnter, onTouchStart, onFocus, ...props }: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [intencion, setIntencion] = useState(false);
  return (
    <Link
      {...props}
      prefetch={intencion ? null : false}
      onMouseEnter={(e) => { setIntencion(true); onMouseEnter?.(e); }}
      onTouchStart={(e) => { setIntencion(true); onTouchStart?.(e); }}
      onFocus={(e) => { setIntencion(true); onFocus?.(e); }}
    />
  );
}
