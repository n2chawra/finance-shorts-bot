// Wing: "More and more, the wing: as it speeds up, air over that still wing lifts, until the rotors only pull."
// A cut through the right wing in flight (the wing beyond the cut left out, its section glowing), the left rotor beyond
// at the far wingtip, the engines halfway over. "wing": the section lights as the answer while the rotors' upward
// arrows still carry the weight; "speeds": streaks of air rush past faster; "air": flow lines draw over and under the
// section, dots riding them; "still": the section holds still while the lines bend harder behind it; "lifts": a lift
// arrow grows out of the wing as the rotors' upward arrows shrink and the engines swing on down; "rotors": the engines
// finish flat (the camera eases out); "pull": the rotors' arrows point only forward, the wing's carrying the weight.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Airfoil, alongLine, Camera3D, Focus, glow, GlowLine, OSP, streamlines, TECH, type V3 } from "../../three/index";
import { anchors, Arrow, Dusk3D, IllTag, k01, keys, onPod, shot, travelled } from "./props";

const CUT = 3.18;
const SEC_X = 1.24 + CUT * Math.tan((6 * Math.PI) / 180) - OSP.chord / 2;

const Wing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wing = m.at("wing", 20);
  const speeds = m.at("speeds", 34);
  const air = m.at("air", 50);
  const still = m.at("still", 66);
  const lifts = m.at("lifts", 74);
  const rotors = m.at("rotors", 90);
  const pull = m.at("pull", 104);
  const tilt = keys(f, [[lifts - 2, 45], [rotors - 2, 16], [rotors + 14, 0]]);
  const a = (tilt * Math.PI) / 180;
  const u0 = travelled(f, (g) => 0.012 + 0.03 * k01(g, speeds - 2, 14));
  const bend = 0.35 + 0.65 * k01(f, still - 2, 14);
  const lines = useMemo(() => streamlines([-1.7, -1.05, -0.55, 0.5, 0.95, 1.5, 2.2], { chord: OSP.chord, thick: 0.23, camber: 0.02, aoa: 0.06, lift: Math.round(bend * 10) / 10, from: -6, to: 7 }), [bend]);
  const lit = k01(f, wing - 2, 8);
  const wingUp = 2.2 * k01(f, lifts - 2, 26);
  const hubL = onPod(-1, tilt, 3.55);
  const rotorUp = 3.8 * Math.sin(a) * (1 - 0.15 * k01(f, lifts, 20));
  const rotorFwd = 3.8 * Math.cos(a) * (0.6 + 0.4 * k01(f, pull - 2, 10));
  const A = anchors(45);
  const SEC = { look: [A.section!.look[0], A.section!.look[1] + 0.5, A.section!.look[2]] as V3, dir: [0.04, -0.1, 1] as V3, d: 9 };
  const streaks: V3[][] = Array.from({ length: 9 }, (_, i) => {
    const y = OSP.wingY - 3 + i * 0.9, z = CUT + 1.5 + (i % 3) * 1.3;
    const x0 = 9 - ((f * (0.25 + 0.9 * k01(f, speeds - 2, 10)) + i * 3.1) % 18);
    return [[x0, y, z], [x0 - 2.2, y, z]];
  });
  return (
    <Dusk3D f={f} ground={{ kind: "run", y: -40, travel: travelled(f, () => 2) }} bob={0.02}
      jet={{ tilt, gear: 0, cutAt: CUT + 0.02, wingLit: 0.5 * lit }} hit={[wing, lifts, pull]}
      overlay={<IllTag top={250} />}>
      {/* close on the cut section from a little below, so it stands big against the sky (not the grey cabin), held while
          the air explains it; a slow creep in after "rotors" */}
      <Camera3D keys={[shot(SEC, 0, 1), shot(SEC, rotors - 4, 0.98), shot(SEC, p.beat.frames, 0.9)]} seed="v2822-wing" />
      <Focus at={A.section!.look} range={8} />
      {/* the section at the cut, flow toward -x (the aircraft flies +x) */}
      <group position={[SEC_X, OSP.wingY, CUT]} rotation-y={Math.PI}>
        <Airfoil chord={OSP.chord} thick={0.23} camber={0.02} span={0.06} material={glow(lit > 0.1 ? TECH.amber : "#56606a", 0.95)} />
        {lines.map((ln, i) => (
          <group key={i}>
            <GlowLine points={ln.map(([x, y]) => [x, y, 0] as V3)} color={i < 3 ? "#9fd8ff" : "#e9f7ff"} width={5} k={k01(f, air - 2, 14)} opacity={0.85} />
            {f >= air && Array.from({ length: 4 }, (_, j) => {
              const u = (u0 + j / 4 + i * 0.07) % 1;
              return <mesh key={j} position={alongLine(ln, u)} material={glow("#ffffff", 1)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>;
            })}
          </group>
        ))}
      </group>
      {streaks.map((s, i) => <GlowLine key={`s${i}`} points={s} color="#ffffff" width={3} k={k01(f, speeds - 2, 6)} opacity={0.5} />)}
      {/* the lift arrows: the wing's (amber) grows, the rotors' upward ones (cyan) shrink, their forward pull stays */}
      <Arrow from={[SEC_X, OSP.wingY + 0.6, CUT + 0.2]} dir={[0, 1, 0]} len={wingUp} color={TECH.amber} r={0.2} />
      <Arrow from={[hubL[0], hubL[1] + 0.8, hubL[2] + 1.5]} dir={[0, 1, 0]} len={rotorUp * k01(f, wing - 4, 10)} color={TECH.cyan} r={0.18} />
      <Arrow from={[hubL[0] + 0.8, hubL[1], hubL[2] + 1.5]} dir={[1, 0, 0]} len={rotorFwd * k01(f, wing - 4, 10)} color={TECH.cyan} r={0.18} />
    </Dusk3D>
  );
};
export default Wing;
