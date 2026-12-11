// The last chapter of "How Poland's Borders Changed" (the line confirmed, today's outline, every era over it): its beats on the shared map stage (Era.tsx), in the chapter's own light (props.tsx LOOKS), under the
// chapter tracker, which punches on the beat's first word.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { EraScene } from "./Era";
import { ChapterBar, LOOKS } from "./props";

const Today: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const first = Object.keys(p.beat.events).find((e) => e !== "start" && e !== "speech" && e !== "end");
  const W = p.tl.width;
  const show = 1;
  return (
    <EraScene p={p} look={LOOKS.today} bar={
      show ? <Alive x={W / 2} y={74} k={show} hit={m.at(first ?? "", 0)} seed="today" idle={0.3}>
        <ChapterBar i={5} W={W} k={show} />
      </Alive> : null
    } />
  );
};
export default Today;
