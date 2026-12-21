// Spike: "Its nose cone slides backward as the jet speeds up, and the cone is only the first trick."
// The hook's pod, close on its mouth. "nose": the cone lights cyan; "cone" (close): the camera moves in on the cone and
// its rail; "slides": it slides back into the pod; "backward": a travel bracket stretches behind it; "speeds" (medium,
// along the pod): the clouds stream faster; "trick": the closed bypass doors and the dark core behind it glint.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BB, Camera3D, Focus, glow, POD, spikeTip, TECH, ThrustBar3D, Label3D } from "../../three/index";
import { glideKeys, HERO, IllTag, k01, podAt, pulse, Sky } from "./props";
import type { CamAnchor } from "../../three/index";

/** hook's close shot (HERO at d 17) is this beat's medium, so the cut matches; "side" pulls back along the pod with the jet in frame */
const MOUTH_S: CamAnchor = { ...HERO, d: 17 };
const SIDE_S: CamAnchor = { look: podAt(2.6), dir: [0.7, 0.75, 1], d: 17 };

const Spike: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nose = m.at("nose", 2);
  const slides = m.at("slides", 20);
  const backward = m.at("backward", 28);
  const jet = m.at("jet", 40);
  const speeds = m.at("speeds", 48);
  const only = m.at("only", 66);
  const trick = m.at("trick", 80);
  const spike = 0.5 + 0.5 * k01(f, slides, 26);
  // the bracket from where the tip started to where it is now (plane x)
  const xa = BB.lipX - BB.podScale[0] * spikeTip(0.5), xb = BB.lipX - BB.podScale[0] * spikeTip(spike);
  const br = k01(f, backward, 10);
  const bar = podAt(3.0);
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[slides, jet, trick]} pitch={0.02 + 0.01 * Math.sin(f / 15)} speed={1.1 + 1.4 * k01(f, jet, 20)}
        plane={{ cut: 1, spike, burn: 0.55 + 0.4 * k01(f, jet, 10), air: 1, airProps: { slow: 0.6, hot: 1, bypass: 0.5 },
          pod: { spikeLit: 0.2 + 0.8 * k01(f, nose, 8), doorLit: Math.max(pulse(f, only + 6, 14), pulse(f, trick + 6, 14)), coreLit: 0.6 * pulse(f, trick + 10, 16) } }}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, { mouth: MOUTH_S, side: SIDE_S }, m.end, 36)} seed="v2121-spike" />
        <Focus at={f < speeds ? MOUTH_S.look : SIDE_S.look} range={8} />
        {br > 0.02 && (
          <group position={[(xa + xb) / 2, 0.55, BB.podZ + 0.2]}>
            <mesh material={glow(POD.colors.spike, 0.9)}><boxGeometry args={[Math.max(0.02, Math.abs(xa - xb)) * br, 0.05, 0.05]} /></mesh>
            {/* an arrowhead at the tip's new place, pointing aft: the way the cone went */}
            <mesh position={[xb - (xa + xb) / 2 - 0.08, 0, 0]} rotation-z={Math.PI / 2} scale={br} material={glow(POD.colors.spike, 0.9)}><coneGeometry args={[0.12, 0.26, 16]} /></mesh>
            <mesh position={[xa - (xa + xb) / 2, 0, 0]} material={glow(POD.colors.spike, 0.9)}><boxGeometry args={[0.04, 0.22 * br, 0.04]} /></mesh>
          </group>
        )}
        {/* the hook's drained gauge, folding away as the cone takes over */}
        {k01(f, nose + 4, 12) < 0.98 && (
          <group position={[bar[0] + 0.6, 2.2, bar[2] + 0.6]} rotation-y={0.75} rotation-x={-0.35}>
            <group scale={1.25 * (1 - k01(f, nose + 4, 12))}><ThrustBar3D soft fill={1} drain={1} share={0.2} f={f} /></group>
          </group>
        )}
        <Label3D at={[xb, 0.2, BB.podZ]} offset={[0.5, 0.8, 0.5]} text="CONE" start={nose} end={speeds} px={56} color={TECH.cyan} />
      </Sky>
    </Freeze>
  );
};
export default Spike;
