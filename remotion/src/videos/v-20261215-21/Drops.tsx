// Drops: "A little droid drops out of its belly on a line, with your bag inside it."
// Same framing as the hook's end (medium on "hero"). "little": the droid drops faster, big in frame; "droid" (close):
// it lights and its name writes on; "drops": line runs out of the winch; "belly": the bay under the drone lights;
// "line": the line glows; "bag" (medium, low): the droid's skin glows and the bag shows inside.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { camKeys, clipAt, IllTag, k01, pulse, Rig, Street } from "./props";

const Drops: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const so = m.at("so", 2);
  const bagW = m.at("bag", 14);
  const door = m.at("door", 26);
  const little = m.at("little", 40);
  const droid = m.at("droid", 48);
  const drops = m.at("drops", 56);
  const belly = m.at("belly", 66);
  const line = m.at("line", 80);
  // continues from the hook's line (3.2): it creeps down on "so", then runs out on "little" and "drops"
  const lenAt = (g: number) => 3.2 + 0.6 * k01(g, so, Math.max(30, little - so), Easing.inOut(Easing.sin)) + 0.5 * k01(g, little, 16) + 0.7 * k01(g, drops, 26, Easing.out(Easing.quad));
  const len = lenAt(f);
  const c = clipAt(len);
  // hero = the hook's last framing; droid = cut under the rig, looking up the line: the droid big in front, the
  // drone's lit belly above it; low = eased back out on the same low side, the whole line from winch to droid
  const A: Record<string, CamAnchor> = {
    hero: { look: [0.2, 13.0, 3], dir: [0.55, 0.42, 1], d: 12.5 },
    droid: { look: [0, 9.8, 3], dir: [0.5, -0.2, 1], d: 12 },
    low: { look: [0, 12.3, 3], dir: [0.55, -0.12, 1], d: 24 },
  };
  return (
    <Freeze frame={f}>
      <Street f={f} lights={1} matLit={pulse(f, door + 8, 20)} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-drops" />
        <Focus at={[c[0], c[1] - 0.4, c[2]]} range={6} />
        <Rig f={f} len={len} sway={0.3 + 0.25 * k01(f, so, 20)} winchLit={pulse(f, so + 4, 14) + pulse(f, drops + 4, 14) + k01(f, belly, 6) * (1 - k01(f, line + 10, 10))} droneLit={pulse(f, belly + 6, 14)} lineLit={k01(f, line, 8)} droidLit={pulse(f, droid + 4, 14) + 0.8 * pulse(f, bagW + 8, 18)} hit={[so, little, droid]} fans={0.5} />
        <Label3D at={[c[0] + 0.25, c[1] - 0.4, c[2] + 0.2]} offset={[0.45, 0.55, 0.4]} text="droid" start={droid} end={line} px={58} color={TECH.cyan} />
      </Street>
    </Freeze>
  );
};
export default Drops;
