// Hook: "Where does every step of the Americas' longest escalator go?"
// Frame 0 (medium, standing on the top landing looking down the climb): the yellow comb across the lower frame, the
// steps rising toward it out of the long climb, a rider coming up behind them, already moving. "step": the step just
// ahead of the rider lights cyan; it climbs, lies flat as it nears the landing, and on "escalator" it slides in under
// the comb's teeth (the comb flashes) and is gone. "longest": the camera rises straight back and up, and the whole
// escalator drops away down its lamp-lit concrete tube; the WHEATON sign writes on over the top.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Rider, escTread, TECH, type CamAnchor } from "../../three/index";
import { anc, blinkAt, EscScene, G, glideKeys, H, IllTag, k01, poseOf, stepAt, TOP_COMB } from "./props";

const SPEED = 0.028;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const folds = m.at("folds", 47);
  const longest = m.at("wheatons", 93);
  const vanish = m.at("vanishes", 104);
  const run = 4 + f * SPEED;
  // the step that reaches the comb on "escalator"
  const lit = stepAt(G.sAtTop(TOP_COMB + 0.05), 4 + vanish * SPEED);
  const litK = 0.75 * k01(f, folds - 4, 10) * (1 - k01(f, vanish + 10, 8));
  // a rider twelve steps behind it, coming up the last of the climb, looking up at the landing
  const rp = poseOf((lit - 12 + G.n) % G.n, run);
  const rider = escTread(rp, -0.24);
  const A: Record<string, CamAnchor> = {
    landing: anc([TOP_COMB + 3.5, H + 5.5, 0.1], [G.x1 - 2.5, H - 3.5, 0]),
    climb: anc([TOP_COMB + 7, H + 8, 2.0], [G.x1 * 0.45, H * 0.4, 0], "wide"),
  };
  return (
    <Freeze frame={f}>
      <EscScene f={f} hit={[folds, vanish]} esc={{ run, lit: [[lit, litK]], combLit: 0.8 * k01(f, vanish - 4, 6) * (1 - k01(f, vanish + 18, 12)) }} overlay={<><IllTag /><SourceLine p={p} /></>}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 108)} seed="v1621-hook" drift={0.015} />
        <Focus at={f < longest ? [G.x1 - 0.5, H - 0.2, 0] : [G.x1 * 0.6, H * 0.6, 0]} range={f < longest ? 5 : 16} />
        <group position={rider}><Rider color="#c8584a" detail hand={0.9} blink={blinkAt(f, [30, 88])} /></group>
        <Label3D at={[G.x1 * 0.55, G.yTop(G.x1 * 0.55) + 2.4, -0.8]} offset={[0.3, 0.5, 0]} text="WHEATON" sub="Metro station" start={longest} px={64} color={TECH.white} />
      </EscScene>
    </Freeze>
  );
};
export default Hook;
