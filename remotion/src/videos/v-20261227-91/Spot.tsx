// Spot: "So what breaks it? Something that was in this pipe before the frost."
// Same pipe: "breaks" close on the bulge as a big ? drops over it and the crack ticks longer; "Something" an arrow points
// down into the water in the clear stretch; "pipe" a ring draws round that water; "before" the camera eases back, a clock
// on the stud spins backward and the ice and the bulge melt away, the pipe calm and flowing; "frost" the frost snaps back,
// the ice and the bulge return, the ? still hanging over the water.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Ring, Stage, View, motion } from "../../flat/kit";
import { BX, CopperPipe, Faucet, Gauge, PY, Query, Wall, cam } from "./props";

const Spot: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const breaks = m.at("breaks", 11), something = m.at("something", 35), pipe = m.at("pipe", 66), before = m.at("before", 75), frost = m.at("frost", 88);
  const c = cam(m, [{ f: 0, z: 1.1, cx: 560, cy: PY - 160 }, { f: breaks, z: 1.26, cx: BX - 60, cy: PY - 110 }, { f: before - 8, z: 1.05, cx: 500, cy: PY - 160 }], 42);
  const back = m.lerp([before, before + 8], [0, 1]) * (1 - m.lerp([frost, frost + 8], [0, 1]));   // the look back: no ice yet
  const spin = m.lerp([before, frost], [0, -720]);
  const clock = m.lerp([before - 4, before + 4], [0, 1]) * (1 - m.lerp([frost + 10, frost + 18], [0, 1]));
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.95 - 0.75 * back}>
          <CopperPipe t={f} ice={-140 + 560 * (1 - back)} bulge={(1 + 0.03 * Math.sin(f / 4)) * (1 - back)} rime={1 - back}
            crack={(0.9 + 0.1 * m.lerp([breaks, breaks + 8], [0, 1])) * (1 - back)} press={0.9 - 0.7 * back} flow={back} glow={0.5 * m.pulse(pipe + 4, 10)} />
          <Gauge k={0.32 - 0.05 * back} t={f} />
          <Faucet t={f} />
          <Ring x={(420 + BX + 110) / 2} y={PY} r={250} ry={150} k={m.lerp([pipe, pipe + 12], [0, 1])} hit={frost} out={before + 2} />
          <FlowArrow from={[BX + 60, PY - 200]} to={[BX + 40, PY - 20]} k={m.lerp([something, something + 10], [0, 1])} width={46} color="#ffd84a" hit={pipe} out={before} />
          {/* the clock on the stud, spinning backward for the look back */}
          {clock > 0 ? (
            <g transform={`translate(250 420) scale(${0.6 + 0.4 * clock})`} opacity={clock}>
              <circle r={96} fill="#ffffff" stroke="#1d1a2b" strokeWidth={9} />
              {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-80} x2={0} y2={-66} stroke="#1d1a2b" strokeWidth={7} transform={`rotate(${a})`} />)}
              <line x1={0} y1={0} x2={0} y2={-66} stroke="#1d1a2b" strokeWidth={10} strokeLinecap="round" transform={`rotate(${spin})`} />
              <line x1={0} y1={0} x2={44} y2={0} stroke="#1d1a2b" strokeWidth={10} strokeLinecap="round" transform={`rotate(${spin / 12})`} />
              <path d="M -120,-40 A 126 126 0 0 0 -90,90" fill="none" stroke="#ffd84a" strokeWidth={10} strokeLinecap="round" />
              <path d="M -90,90 l -2,-34 l 30,16 Z" fill="#ffd84a" />
            </g>
          ) : null}
          <Query k={m.pop(breaks)} t={f} x={BX + 60} y={PY - 290} />
        </Wall>
      </View>
    </Stage>
  );
};
export default Spot;
