// Wrist: "and they get in at your wrist, with a tool that leaves before you do."
// The glass forearm on deep blue, the red artery under the skin. "get": the camera dives down to the wrist. "wrist"
// (close): a ring glows where a small opening is made and the thin tube slips through the skin into the artery. "tool":
// its tip glides on up the artery, blood cells streaming past it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Catheter, Focus, glow } from "../../three/index";
import { HeartInset } from "./HeartInset";
import { BlueStage, BODYA, camKeys, IllTag, k01, Label3D, q, StandingBody, WAY, WhereBadge, WRIST } from "./props";

const Wrist: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const they = m.at("they", 2), way = m.at("way", 4), opening = m.at("opening", 40), wrist = m.at("wrist", 30), leaves = m.at("leaves", 60), before = m.at("before", 80);
  const inn = Math.min(opening, wrist);
  const draw = 0.035 * k01(f, inn, 20) + 0.03 * k01(f, opening, 24) + 0.05 * k01(f, before, 30);
  const ghost = k01(f, leaves, 6) * (1 - k01(f, leaves + 10, 24));
  const ring = k01(f, inn - 6, 8) * (1 - k01(f, inn + 40, 20));
  return (
    <BlueStage f={f} overlay={<><IllTag /><WhereBadge text="WRIST" o={k01(f, they + 10, 10)} /><HeartInset f={f} /></>} motes={[0.24, 1.0, 0.04]} spread={0.5} warm={[0.4, 1.0, 0.4]}>
      <Camera3D keys={camKeys(p, BODYA)} seed="wrist" drift={0.003} />
      <Focus at={WRIST} range={0.25} />
      <StandingBody f={f} hit={opening} id="wrist" s={{ draw, tip: 0.45 * k01(f, inn, 8), heart: { narrow: 1 } }} />
      {ghost > 0.02 && <Catheter id="wrist-ghost" points={[WAY[1]!, WAY[0]!, [WAY[0]![0] + 0.02, WAY[0]![1] - 0.05, WAY[0]![2] + 0.06]]} draw={ghost} r={0.0022} trail={0.4} />}
      {ring > 0.02 && (
        <mesh position={[WRIST[0], WRIST[1] - 0.012, WRIST[2] + 0.018]} rotation-x={0.2} material={glow("#ffc24a", q(ring, 20))} userData={{ noClip: true }}>
          <torusGeometry args={[0.007, 0.0012, 8, 32]} />
        </mesh>
      )}
      <Label3D at={WRIST} offset={[-0.08, 0.03, 0.03]} text="WRIST ARTERY" start={way} end={opening + 50} px={58} color="#ff9a8a" align="right" dot={0.012} />
      <Label3D at={WAY[1]!} offset={[0.07, 0.05, 0.03]} text="THIN TUBE" start={Math.max(opening, wrist) + 6} px={58} color="#e9eef7" dot={0.012} />
    </BlueStage>
  );
};
export default Wrist;
