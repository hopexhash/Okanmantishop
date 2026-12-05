import { notFound } from "next/navigation";
import { MascotLab } from "./lab";

export const metadata = { robots: { index: false, follow: false } };

/** Development-only playground for the mascot system. */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <MascotLab />;
}
