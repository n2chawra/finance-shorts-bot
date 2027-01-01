// Hook: "The Valkyrie bomber folded its own wings down, in flight,"
// Frame 0 (flash-forward): close, almost head-on, on the right wing, the outer panel already swinging down on
// its glowing hinge line, the whole panel and hinge in frame against the deep sky. "Valkyrie" (cut, wide, from ahead
// and a little above): the whole white bomber over the dark Mojave, tips level, its name writing on by the nose; "folded": both
// outer panels swing down together, hinges lit; "wings" (medium on the right wing): the drooped panel large, still
// settling; "flight": the desert streams faster below.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { glideKeys, IllTag, k01, pulse, Sky } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const name = m.at("valkyrie", 14);
  const folded = m.at("folded", 24);
  const wings = m.at("wings", 40);
  const flight = m.at("flight", 56);
  const flash = f < name;
  // the flash-forward is already moving at frame 0; after the cut the tips start level and fold on "folded"
  const droop = flash ? 0.12 + 0.38 * k01(f, -4, name + 4) : 0.04 + 0.46 * k01(f, folded, Math.max(30, flight - folded));
  const anchors: Record<string, CamAnchor> = {
    // nearly head-on and a touch low: the fold reads as the panel's angle against the sky
    tip: { look: [-2.0, -0.4, 1.6], dir: [0.75, 0.8, 1], d: 22 },
    plane: { look: [-0.8, -0.4, 0.6], dir: [0.9, 0.4, 0.6], d: 11 },
    wing: { look: [-4.6, -0.6, 2.4], dir: [0.9, 0.42, 0.55], d: 10 },
  };
  const lit = flash ? 0.9 : 0.85 * k01(f, folded, 8) * (1 - 0.5 * k01(f, wings + 20, 20));
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={1.6 + 1.4 * k01(f, flight, 14)} pitch={0.01 * Math.sin(f / 18)} roll={0.02 * Math.sin(f / 23)}
        plane={{ droop, hingeLit: lit, tipLit: flash ? 0.25 : 0.3 * k01(f, folded, 8), burn: 0.8, trail: 0.6 }} hit={[name, folded]}
        overlay={<><IllTag />{f >= name - 1 && <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${0.55 * pulse(f, name, 4)})` }} />}</>}>
        <Camera3D keys={glideKeys(p, m.at, anchors, m.end, 30)} seed="v0121-hook" />
        <Focus at={flash ? anchors.tip!.look : f < wings ? anchors.plane!.look : anchors.wing!.look} range={14} />
        <Label3D at={[5.0, 0.5, 0]} offset={[0.2, 2.6, 1.2]} text="XB-70 VALKYRIE" start={name} end={wings} px={64} color={TECH.white} />
      </Sky>
    </Freeze>
  );
};
export default Hook;
