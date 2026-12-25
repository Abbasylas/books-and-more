import "@/app/globals.css";
import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import { baseMeta } from "@/lib/meta";

export const metadata = baseMeta;
export { viewport } from "@/lib/viewport";

export default function Layout({ children }: { children: ReactNode }) {
  return <Shell locale="ar">{children}</Shell>;
}
