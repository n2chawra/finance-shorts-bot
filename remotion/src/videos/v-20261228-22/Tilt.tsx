// Tilt: "like a helicopter. Tipped forward, they pull like propellers, so it flies nearly twice as fast."
// In the air over the desert from the front right. "helicopter": it hangs in the hover, the downwash arrows pointing
// down under both rotors; "tipped": close on the right pod as both nacelles tip forward on their pivots; "forward": the
// wash arrows swing round behind the rotors; "pull": the camera eases out as it lunges ahead, the desert streaking
// below; "propellers": streams of air pour back off both discs; "twice": a ghost helicopter that kept pace falls behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GhostHeli, GlowLine, TECH, type V3 } from "../../three/index";
import { anchors, Arrow, Dusk3D, k01, keys, onPod, shot, travelled } from "./props";

const Tilt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heli = m.at("helicopter", 4);
  const tipped = m.at("tipped", 30);
  const forward = m.at("forward", 40);
  const pull = m.at("pull", 54);
  const props = m.at("propellers", 66);
  const twice = m.at("twice", 92);
  const tilt = keys(f, [[tipped - 2, 90], [tipped + 26, 0]]);
  const speed = (g: number) => 0.15 + 2.4 * k01(g, pull - 4, 20);
  const travel = travelled(f, speed);
  const A = anchors(45);
  const a = (tilt * Math.PI) / 180;
  const wash: V3 = [-Math.cos(a), -Math.sin(a), 0];
  const armK = 0.6 + 0.4 * k01(f, forward - 2, 10);
  // the ghost: alongside from "pull", flying at half the speed after "twice"
  const ghostX = -travelled(Math.max(0, f - twice), (g) => 0.5 * speed(g + twice)) * k01(f, twice - 4, 6);
  return (
    <Dusk3D f={f} ground={{ kind: "run", y: -30, travel }} att={{ pitch: -0.07 * k01(f, pull - 4, 16) }}
      jet={{ tilt, gear: 0 }} hit={[tipped, pull]}>
      {/* the whole aircraft held while both engines tip (no close-up: the swing reads whole); one slow ease on "pull"
          a little toward the nose and out as it speeds off, the ghost helicopter falling behind */}
      <Camera3D keys={[shot(A.whole!, 0, 0.92, { lift: 3 }), shot(A.whole!, pull - 2, 0.92, { lift: 3 }), shot(A.whole!, pull + 40, 1.12, { yaw: 0.22, lift: 2 })]} seed="v2822-tilt" />
      <Focus at={A.whole!.look} range={18} />
      {([1, -1] as const).map((sd) => {
        const hub = onPod(sd, tilt, 3.55);
        const from: V3 = [hub[0] + wash[0] * 1.2, hub[1] + wash[1] * 1.2, hub[2] + sd * 1.8];
        return (
          <group key={sd}>
            <Arrow from={from} dir={wash} len={4.2 * armK * k01(f, heli - 2, 10)} color={TECH.cyan} r={0.16} />
            {[-1.6, 0, 1.6].map((dy, i) => {
              const pts: V3[] = Array.from({ length: 10 }, (_, j) => [hub[0] - 1 - j * 2.4, hub[1] + dy * 1.4, hub[2] + (i - 1) * 1.2]);
              return <GlowLine key={i} points={pts} color="#dff4ff" width={4} k={k01(f, props - 2, 14) * (tilt < 20 ? 1 : 0)} dashed dash={1.4} gap={1.1} flow={f * 0.9} opacity={0.75} />;
            })}
          </group>
        );
      })}
      <group position={[ghostX, 0.4, -19]}>
        <GhostHeli k={k01(f, pull, 12)} L={15} psi={f * 0.5} />
      </group>
    </Dusk3D>
  );
};
export default Tilt;
