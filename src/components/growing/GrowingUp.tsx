import { Drawing } from "@/components/Drawing";
import { PARADE } from "@/panda/parade";
import { AgeDial } from "./AgeDial";
import s from "./GrowingUp.module.css";
import { Parade } from "./Parade";

export function GrowingUp() {
  return (
    <section className={`${s.grow} pad`} id="growing">
      <div className={`${s.grid} mid`}>
        <h2>They start out the size of a stick of butter</h2>
        <AgeDial />
        <p className={`${s.source} small`}>
          Weights from three weeks to one year are those of Xiao Qi Ji, a cub born at the National Zoo in Washington in
          2020. Sizes are drawn roughly to scale.
        </p>
      </div>
      <Parade walkers={PARADE.map(({ scale, rolls, late }) => ({ scale, rolls, late }))}>
        {PARADE.map(({ scale, rolls, markup }) => (
          <Drawing key={scale} viewBox={rolls ? "-104 -92 208 208" : "-132 -112 264 220"} markup={markup} />
        ))}
      </Parade>
    </section>
  );
}
