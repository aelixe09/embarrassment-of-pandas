import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Drawing } from "@/components/Drawing";
import { Shortcuts } from "@/components/Shortcuts";
import { fonts } from "@/fonts";
import { NIGHT_SCRIPT } from "@/lib/night";
import { Onlookers } from "@/life/Onlookers";
import { PARTS } from "@/panda/parts";
import "./globals.css";
import "@/panda/panda.css";
import "@/life/life.css";

export const metadata: Metadata = {
  title: { default: "Embarrassment of pandas", template: "%s | Embarrassment of pandas" },
  description:
    "A pile of cartoon pandas to poke, cuddle and feed, six true facts, a game of hide and seek, and a panda maker.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fonts} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a constant of ours that has to run before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: NIGHT_SCRIPT }} />
        {/* shapes that every panda on the page reuses */}
        <Drawing markup={`<defs>${PARTS}</defs>`} width="0" height="0" style={{ position: "absolute" }} />
        {children}
        <Onlookers />
        <Shortcuts />
      </body>
    </html>
  );
}
