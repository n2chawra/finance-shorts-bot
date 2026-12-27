// Swell: "That copper keeps swelling, though the water in this pipe normally pushes at only about {fact2} pounds per square inch,"
// Same pipe, closer and further along: "copper" the camera pushes in on the bulge as it swells on and the crack runs
// longer and keeps spitting beads, strain marks flickering on the stretched copper, its shine bending round it; "water" the water inside is pressed toward the faucet (dashes run right);
// "pushes" the gauge's level bobs at its normal mark; "about" the camera eases back so the gauge's plate with the normal
// figure sits beside the huge bulge: a small push, a big swelling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, FlowArrow, Stage, View, motion } from "../../flat/kit";
import { BX, CopperPipe, Faucet, GX, Gauge, PY, Wall, cam } from "./props";

type Params = { fig?: { normal?: string } };

const Swell: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const normal = (p.beat.params as Params).fig?.normal ?? "";
  const copper = m.at("copper", 17), swelling = m.at("swelling", 37), water = m.at("water", 60), pushes = m.at("pushes", 103), about = m.at("about", 132);
  const c = cam(m, [{ f: 0, z: 1.02, cx: 470, cy: PY - 20 }, { f: copper, z: 1.26, cx: BX - 20, cy: PY - 60 }, { f: about - 6, z: 1.1, cx: 560, cy: PY - 160 }], 32);
  const bulge = 0.86 + 0.14 * m.lerp([copper, swelling + 20], [0, 1]) + 0.03 * Math.sin(f / 4);
  const crack = 0.6 + 0.3 * m.lerp([copper, swelling + 16], [0, 1]);
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.95}>
          <CopperPipe t={f} ice={418 + 6 * m.lerp([0, m.end], [0, 1])} bulge={bulge} crack={crack} split={0.07} strain={0.6 + 0.4 * m.lerp([swelling, swelling + 10], [0, 1])}
            press={0.8 + 0.15 * m.lerp([water, water + 12], [0, 1])} glow={0.4 * m.pulse(water + 6, 10)} flow={m.lerp([water, water + 8], [0, 0.7])} />
          <Alive x={GX} y={PY - 90} hit={pushes}><Gauge k={0.32 + 0.03 * Math.sin(f / 9)} t={f} figure={f >= about ? normal : undefined} /></Alive>
          <FlowArrow from={[BX - 60, PY + 10]} to={[BX + 160, PY + 10]} k={m.lerp([water, water + 12], [0, 1])} width={40} color="#7fd0ff" />
          <Faucet t={f} />
        </Wall>
      </View>
    </Stage>
  );
};
export default Swell;
