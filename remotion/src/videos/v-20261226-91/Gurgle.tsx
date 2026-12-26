// Gurgle: "Then air slips in, and that gurgle is the siphon letting go."
// Close on the almost empty bowl: "air" big bubbles burst in at the sump; "slips" they ride up the near side of the bend;
// "gurgle" close on the crest as they reach it: the toilet shudders and dark sound rings burst from the bend;
// "siphon" a SIPHON tag lands by it; "go" the camera eases back as the water column breaks and falls away down the
// far side, the bend left full of air.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, Tag, View, motion } from "../../flat/kit";
import { SoundRings, ToiletCut } from "../../flat/house";
import { AirAlong, Bathroom, Swirl, TS, TX, TY, bigToilet, cam } from "./props";

const Gurgle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const air = m.at("air", 11), slips = m.at("slips", 16), gurgle = m.at("gurgle", 46), siphon = m.at("siphon", 67), go = m.at("go", 88);
  const c = cam(m, [{ f: 0, z: 1.25, cx: 620, cy: 1000 }, { f: slips, z: 1.3, cx: 500, cy: 960 }, { f: siphon - 4, z: 1.05, cx: 550, cy: 880 }], 30);
  const reach = m.lerp([air, gurgle], [0.05, 0.56]);
  const from = m.lerp([go - 16, go + 8], [0, 1]);
  const [cx, cy] = bigToilet.crest;
  return (
    <Stage p={p} bg="#cfe3f2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom deco t={f} />
        <Alive x={TX} y={TY} hit={gurgle} punch={0.05}>
          <ToiletCut x={TX} y={TY} s={TS} t={f} tank={0.12 + 0.15 * m.lerp([go, m.end], [0, 1])} flap={1 - from} bowl={0.04 + 0.06 * m.lerp([go, m.end], [0, 1])} trap={1} trapFrom={Math.max(from, reach * 0.9)} flow={2} />
          <Swirl bowl={0.12} k={1 - m.lerp([gurgle, siphon], [0, 1])} t={f} />
          <AirAlong pts={bigToilet.trap} k0={0} k={Math.max(reach, from)} t={f} n={7} r={30} speed={0.7} />
        </Alive>
        <SoundRings x={cx} y={cy - 70} r={110} p={m.lerp([gurgle, gurgle + 26], [0, 1.5], (x) => x)} color="#1f3b63" />
        <SoundRings x={cx} y={cy - 70} r={110} p={m.lerp([gurgle + 12, gurgle + 38], [0, 1.5], (x) => x)} color="#1f3b63" />
        <Tag x={560} y={660} w={300} h={92} text="SIPHON" rot={-3} k={m.pop(siphon)} hit={go} bg="#ffd84a" />
      </View>
    </Stage>
  );
};
export default Gurgle;
