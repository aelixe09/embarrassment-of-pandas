import type { Metadata } from "next";
import { Maker } from "@/components/maker/Maker";
import { Shelf } from "@/components/maker/Shelf";
import { Top } from "@/components/page/Top";
import { NOBODY } from "@/panda/toys";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "The panda workshop",
  description: "Make a panda, keep it on your shelf, and send it to a friend.",
};

export default function MakePage() {
  return (
    <main className={s.workshop}>
      <Top here="/make" />
      <Maker page />
      <Shelf nobody={NOBODY} />
    </main>
  );
}
