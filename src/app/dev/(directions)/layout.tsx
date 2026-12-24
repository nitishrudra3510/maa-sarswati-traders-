import { notFound } from "next/navigation";
import { isDev } from "@/lib/env";

/** Design direction previews. Development only; a production build returns 404. */
export default function DirectionsLayout({ children }: { children: React.ReactNode }) {
  if (!isDev) notFound();
  return children;
}
