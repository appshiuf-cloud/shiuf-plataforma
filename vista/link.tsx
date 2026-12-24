import type { AnchorHTMLAttributes } from "react";
import { aHash } from "./navegacion.ts";

export default function Link({ href, prefetch, ...props }: { href: string; prefetch?: unknown } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  void prefetch; // solo la entiende Next
  return <a href={aHash(href)} {...props} />;
}
