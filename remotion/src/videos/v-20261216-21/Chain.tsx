// Chain: "A chain links every cart, and a motor drives the whole loop up all {fact1} feet."
// Side-on under the top of the climb, the near truss see-through (medium on "chain"): "chain": the step chain glows,
// thick enough to read, running from axle to axle under every step; "links": the steps ride on it, STEP CHAIN writes
// on. "motor": the camera glides along to the top, where the motor lights and its drive chain turns the big sprocket;
// "drives": the sprocket turns faster and drags the whole loop round. "all": the camera pulls straight back to show the
// glowing loop wrapping the sprocket and running away down the climb and back, the length plate counting up over it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { anc, EscScene, G, glideKeys, H, IllTag, k01 } from "./props";

type Params = { fig?: { length?: string } };

const Chain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const chain = m.at("chain", 13);
  const links = m.at("links", 24);
  const motor = m.at("motor", 69);
  const hauls = m.at("hauls", 79);
  const all = m.at("all", 114);
  // the chain creeps, then the motor drives it faster (integrated, so the steps never jump)
  const d = f - hauls;
  const extra = d <= 0 ? 0 : d < 12 ? (d * d) / 24 : d - 6;
  const run = 3 + f * 0.012 + 0.016 * extra;
  const plate: V3 = [G.x1 - 0.2, H + 1.4, 0.6];
  const A: Record<string, CamAnchor> = {
    chain: anc([G.x1 - 1.6, H - 0.8, 6.3], [G.x1 - 2.2, H - 1.6, 0.3]),
    motor: anc([G.xb + 0.9, H - 0.1, 6.2], [G.xb + 0.5, H - 0.7, 0.2]),
    loop: anc([G.x1 + 1.9, H + 0.2, 12.6], [G.x1 + 1.3, H - 1.0, 0.2], "wide"),
  };
  return (
    <Freeze frame={f}>
      <EscScene f={f} hit={[chain, motor, hauls]} esc={{ run, ghost: 1, rails: false, chain: k01(f, chain, 10), chainScale: 2.6, drive: 0.4 * k01(f, motor, 8) }} shaft={false} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 42)} seed="v1621-chain" drift={0.015} />
        <Focus at={f < motor ? [G.x1 - 2.2, H - 1.6, 0.3] : f < all ? [G.xb + 0.5, H - 0.7, 0.2] : [G.x1 + 1.3, H - 1.0, 0.2]} range={f < all ? 5 : 9} />
        <pointLight position={[G.xb - 1.5, H + 0.5, 3.2]} intensity={12} distance={7} color="#dbe8ff" />
        <Label3D at={[G.x1 - 2.4, G.yTop(G.x1 - 2.4) - 0.05, 0.55]} offset={[0.25, -0.9, 0.3]} text="STEP CHAIN" start={links} end={motor} px={58} color="#9fd8ff" />
        <Label3D at={[G.xb + 1.1, H - 0.8, 0.3]} offset={[0.2, -1.0, 0.3]} text="MOTOR" start={motor + 2} end={all} px={58} color={TECH.cyan} />
        {fig.length && <FigLabel3D fig={fig.length} caption="feet of escalator" at={plate} start={all + 6} count={18} px={120} color={TECH.amber} />}
      </EscScene>
    </Freeze>
  );
};
export default Chain;
