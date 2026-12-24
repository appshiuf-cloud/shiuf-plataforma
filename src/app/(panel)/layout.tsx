import type { ReactNode } from "react";
import { Marco } from "@/armado/marco.tsx";

export default function Panel({ children }: { children: ReactNode }) {
  return <Marco>{children}</Marco>;
}
