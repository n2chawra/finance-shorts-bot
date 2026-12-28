// Turns: "and turns into a plane without ever landing."
// Opens on the Hook's last framing (match). "turns": both nacelles start to swing forward together; "plane": it surges
// ahead out of its dust, engines now pointing ahead, the camera easing out to the chase view; "without": a dashed line
// traces where it went, straight up off the pad, then level forward; "landing": the pad it never touched again slides
// away behind, its ring lighting, while the bar inside the wing keeps spinning behind its "?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, LiftJet, SandRing, TECH, type V3 } from "../../three/index";
import { HOOK_ALT, HOOK_LIFT, HOOK_SHOT } from "./Hook";
import { anchors, Ask, BAR_Q, c01, Dusk3D, k01, keys, onPod, patchSee, shot, travelled } from "./props";

const Turns: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const turns = m.at("turns", 2);
  const plane = m.at("plane", 26);
  const without = m.at("without", 40);
  const landing = m.at("landing", 64);
  const tilt = keys(f, [[turns, 90], [plane + 20, 12], [landing + 6, 0]]);
  const speed = (g: number) => 0.95 * k01(g, turns + 8, plane + 18 - turns);
  const travel = travelled(f, speed);
  const alt = HOOK_ALT + 1.2 * k01(f, plane, 30);
  const A = anchors(90);
  const padX = -travel;
  const hubY = onPod(1, 90, 3.55)[1];
  const dw = 0.8 * (1 - k01(f, turns, 30));
  // the path: up from the pad, then level ahead to the aircraft (relative to the ground, which moved back)
  const path: V3[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = padX + travel * c01((u - 0.35) / 0.65) ** 1.4;
    const y = -alt + 0.3 + (alt + 0.7) * c01(u / 0.35) ** 0.6;
    path.push([x, Math.min(y, 1.0), 4.2]);
  }
  return (
    <Dusk3D f={f} ground={{ kind: "pad", y: -alt, x: padX }} att={{ pitch: -0.06 * k01(f, plane - 6, 20) * (1 - 0.5 * k01(f, landing, 20)) }}
      jet={{ tilt, gear: 1, wingSee: patchSee(1), shaft: true, shaftSpin: f * 0.45 }} hit={[turns, plane]}>
      {/* the hook's exact framing, then on "plane" one slow swing a little toward the nose and out, so the whole aircraft
          (nose and both rotors) stays in frame as it flies off; held from there */}
      <Camera3D keys={[shot(A.whole!, 0, HOOK_SHOT, { lift: HOOK_LIFT }), shot(A.whole!, plane, HOOK_SHOT, { lift: HOOK_LIFT }), shot(A.whole!, plane + 34, 1.02, { yaw: 0.2, lift: 3 })]} seed="v2822-turns" />
      <Focus at={A.whole!.look} range={18} />
      <SandRing at={[padX, -alt + 0.05, 0]} k={0.6 * (1 - k01(f, plane, 24))} f={f + 90} r0={3} r1={18} n={90} />
      {dw > 0.05 && ([1, -1] as const).map((sd) => (
        <LiftJet key={sd} at={[onPod(sd, tilt, 3.55)[0], hubY - 0.4, sd * 7.05]} len={hubY + alt - 0.6} r={2.4} k={dw} f={f + 90} seed={`dw${sd}`} />
      ))}
      <GlowLine points={path} color={TECH.amber} width={11} k={k01(f, without - 2, 18)} dashed dash={1.2} gap={0.8} flow={-f * 0.1} />
      {/* the pad's ring lights: never touched again */}
      <mesh position={[padX, -alt + 0.08, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[7.3, 8.0, 64]} />
        <meshBasicMaterial color={TECH.amber} transparent opacity={0.9 * k01(f, landing - 2, 10)} depthWrite={false} toneMapped={false} />
      </mesh>
      <Ask at={[BAR_Q[0], BAR_Q[1] + 0.12 * Math.sin(f / 7), BAR_Q[2]]} start={-30} px={110} />
    </Dusk3D>
  );
};
export default Turns;
