import type { Metadata } from "next";
import { Drawing } from "@/components/Drawing";
import { back } from "@/panda/poses";
import s from "./not-found.module.css";

export const metadata: Metadata = { title: "Nobody here" };

export default function NotFound() {
  return (
    <main className={s.lost}>
      <Drawing viewBox="-115 -128 230 247" markup={back()} />
      <h1>Nobody here</h1>
      <p>This page is pretending to be a rock.</p>
      <a href="/">Back to the pile</a>
    </main>
  );
}
