// Trap: "Now the water between the plug and the closed faucet has nowhere to go,"
// The whole run from the plug to the faucet: "water" the trapped stretch lights blue; "plug" the plug's front flashes as
// a wall; "closed" the faucet's handle snaps shut; "faucet" a padlock lands on it; "nowhere" the camera settles on the
// stretch as arrows in the water run to each end, hit and bounce back: boxed in at both ends.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, FlowArrow, Stage, View, motion } from "../../flat/kit";
import { CopperPipe, Faucet, PX1, PY, Wall, cam } from "./props";

const ICEX = 384;

const Trap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const water = m.at("water", 24), plug = m.at("plug", 48), closed = m.at("closed", 67), faucet = m.at("faucet", 81), trapped = m.at("nowhere", 101);
  const c = cam(m, [{ f: 0, z: 1.05, cx: 480, cy: PY - 60 }, { f: closed - 6, z: 1.1, cx: 620, cy: PY - 220 }], 44);
  const k = m.lerp([trapped, trapped + 8], [0, 1]);
  // two arrows in the water: they run to the ends and spring back, twice a second
  const bounce = Math.abs(Math.sin((f - trapped) / 6));
  const mid = (ICEX + PX1) / 2;
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.95}>
          <CopperPipe t={f} ice={ICEX} seal={1} press={0.35 + 0.35 * m.lerp([trapped, trapped + 12], [0, 1])}
            glow={m.lerp([water, water + 10], [0, 0.7]) + 0.5 * m.pulse(trapped + 4, 8) + 0.3 * m.pulse(trapped + 22, 8)} />
          <rect x={ICEX - 24} y={PY - 70} width={34} height={140} rx={14} fill="#ffffff" opacity={0.95 * m.pulse(plug + 4, 12)} />
          {k > 0 ? (
            <g>
              <FlowArrow from={[mid - 20, PY]} to={[ICEX + 40 + 40 * (1 - bounce), PY]} k={k} width={44} color="#ffd84a" />
              <FlowArrow from={[mid + 20, PY]} to={[PX1 - 110 - 40 * (1 - bounce), PY]} k={k} width={44} color="#ffd84a" />
            </g>
          ) : null}
          {/* each time the arrows reach an end they hit a wall: a flash at the ice and at the elbow */}
          {k > 0 ? [ICEX + 10, PX1 - 90].map((x) => <rect key={x} x={x - 12} y={PY - 60} width={24} height={120} rx={10} fill="#ffffff" opacity={0.8 * Math.max(0, bounce - 0.8) * 5} />) : null}
          <Alive x={860} y={480} hit={closed}><Faucet t={f} closed={m.lerp([closed - 6, closed + 2], [0.35, 1])} lock={m.pop(faucet)} /></Alive>
        </Wall>
      </View>
    </Stage>
  );
};
export default Trap;
