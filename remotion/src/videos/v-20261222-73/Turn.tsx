// Turn: "पर सबसे भारी हिस्सा? भाप बनता ही नहीं, तली में रहता है।"
// Looking down into the opened bottom of the column: a thick black pool fills its bottom head under the glowing
// trays. "भारी": the pool sways once, heavy and slow; "भाप": pale hot vapour boils off all around it and streams up
// out of frame while the black pool stays flat; "नहीं": a black blob heaves up out of the pool, stretches and drops back
// with a ring; "तली": the camera sinks below the head, where the pool drains slowly down the bottom line, black.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, COL, CrudeColumn, FewTrays, HeavyPool, k01, motion, Plume, Tag, World } from "./props";

const POOL_Y = COL.skirtTop - COL.head * 0.8 + (COL.head * 0.8 + 1.4) * 0.98;

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bhari = m.at("भारी", 24);
  const bhap = m.at("भाप", 46);
  const nahin = m.at("नहीं", 63);
  const tali = m.at("तली", 76);
  const pose = camPath(f, [
    { at: 0, pos: [-2.0, 14.8, 9.6], look: [0.3, 7.2, 0.3], fov: 48 },
  ], 22, 0.16, 114);
  const v = k01(f, bhap - 6, 12);
  return (
    <World f={f} look={pose.look} shadowBox={14} focus={null}>
      <CamNow pose={pose} />
      <Punch f={f} hit={bhari} at={[0, POOL_Y, 0]} amt={0.012}>
        <CrudeColumn t={f + 1310} cut={1} heat={0.45} inside={false} flows={{ residue: 0.012 }} />
        <FewTrays t={f} only={[2, 5]} glow={0.4} level={() => 0.5} />
        <HeavyPool y={POOL_Y + 0.03} R={COL.r0 - 0.1} f={f} lift={k01(f, nahin - 6, 34)} heave={k01(f, bhari - 2, 4) + k01(f, tali, 4)} />
      </Punch>
      {[[-2.5, 0.6], [2.5, 0.7], [-1.6, 2.2], [1.7, 2.2], [0, -2.6], [-2.4, -1.4], [2.4, -1.2]].map(([x, z], i) => (
        <Plume key={i} at={[x!, POOL_Y + 0.6, z!]} t={f + i * 6} k={v} col="#fff1d6" col2="#ffd7a0" n={7} rise={5} spread={0.3} size={0.8} rate={0.045} seed={i} opacity={0.8} />
      ))}
      <Tag at={[0.4, POOL_Y + 1.6, 1.4]} w={1.9} ry={-0.33} text="सबसे भारी" bg="#2b2b2b" f={f} hit={bhari} />
    </World>
  );
};
export default Turn;
