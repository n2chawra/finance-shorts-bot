// Hook: "Not one electron in your bedroom lamp"
// Frame 0: close on the bedroom wall sliced open, the house cable's white sheath cut back, the hot wire's copper with its
// electrons already rocking, one ringed in the middle. "electron" the ring punches and an ELECTRON tag lands beside it on
// a leader line; "bedroom" the camera eases back to the whole bedroom, a hand reaching for the switch; "lamp" a ring draws
// round the dark ceiling lamp and the cord to it flickers pale.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, INK, Ring, Stage, Tag, View, motion } from "../../flat/kit";
import { BLAMP, BSW, Bedroom, Hand, RING, cabDot, cam } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const el = m.at("electron", 4), bed = m.at("bedroom", 24), lamp = m.at("lamp", 40);
  const [rx, ry] = cabDot(RING);
  const c = cam(m, [{ f: 0, z: 1.32, cx: rx + 90, cy: ry + 10 }, { f: bed - 14, z: 1.04, cx: 530, cy: 800 }], 33);
  const tp = m.pop(el + 2);
  const tag = tp > 0 ? 0.6 + 0.4 * tp : 0;
  const lead = m.lerp([el, el + 8], [0, 1]);
  return (
    <Stage p={p} bg="#36416a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bedroom t={f} amp={7}>
          <Glow x={rx} y={ry} r={110 + 14 * Math.sin(f / 4)} color="#ffd23a" o={0.45} />
          <Alive x={rx} y={ry} hit={el} ring="#ffffff" ringR={50}><circle cx={rx} cy={ry} r={44} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.85} /></Alive>
          {lead > 0 ? <line x1={rx + 46} y1={ry} x2={rx + 46 + 120 * lead} y2={ry} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
          <Tag x={rx + 160} y={ry - 45} w={290} h={90} text="ELECTRON" size={48} k={tag} out={bed + 10} bg="#ffd23a" />
          <Hand x={BSW[0] + 30} y={BSW[1]} k={m.lerp([bed, bed + 20], [0, 0.8])} />
          <Ring x={BLAMP[0]} y={BLAMP[1] - 30} r={130} k={m.lerp([lamp, lamp + 12], [0, 1])} color="#ffffff" />
        </Bedroom>
      </View>
    </Stage>
  );
};
export default Hook;
