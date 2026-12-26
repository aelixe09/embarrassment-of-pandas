import type { ReactNode } from "react";
import { Footer } from "@/components/footer/Footer";

/** Every page but the first. They bring their own navigation, in their own colors. */
export default function PagesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
