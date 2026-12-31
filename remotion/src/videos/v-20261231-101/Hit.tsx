// Hit: "{fact1} seconds after he left it, the F-sixteen hits the ground, and he comes down under that canopy, alive."
// Two shots. Wide and long across the airfield from the sand by the runway: the timing board stands in front, and far
// beyond it, above the board, the empty jet sinks its last few feet; on "seconds" the board paints on the figure; on
// "left" the jet drops toward the field; on "hits" it meets the ground in a long, low dust cloud, small in frame (no fire
// shown). On "comes" a cut to him: medium beside him under the open canopy, swinging down toward the grass, the dust
// far behind; on "canopy" it swings wide as his boots near the grass; on "alive" his boots touch, his knees give, and the
// canopy settles over behind him.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type V3 } from "../../three/index";
import { BaseBoard, Chute, Pilot } from "../../three/daylight/ejection";
import { FieldStage, IllTag, Jet, k01, lerp, shot } from "./props";

type P = { fig?: { time?: string } };

/** the board on the sand beside the runway, the crash far beyond it, and the spot where he lands */
const BOARD: V3 = [1.5, 0, 20];
const CRASH: V3 = [-16, 0, -190];
const LAND: V3 = [9, 0, 30];

const Dust: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  if (k <= 0) return null;
  return (
    <group position={CRASH}>
      {Array.from({ length: 22 }, (_, i) => {
        const side = (i % 2 ? 1 : -1) * (i / 22);
        const r = 2.5 + (i % 4) * 0.9;
        const grow = Math.min(1, k * 1.4);
        return (
          <mesh key={i} position={[side * 34 * grow + 6 * k, r * 1.3 * grow + 0.05 * f * k * (i % 3), ((i * 7) % 5) - 2]}>
            <sphereGeometry args={[r * (0.6 + 1.6 * grow), 12, 9]} />
            <meshStandardMaterial color={i % 3 ? "#8f8473" : "#a49580"} roughness={1} transparent opacity={0.7 * Math.min(1, k * 3) * (1 - 0.3 * k)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const Hit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const seconds = m.at("seconds", 4);
  const left = m.at("left", 14);
  const hits = m.at("hits", 30);
  const comes = m.at("comes", 50);
  const canopy = m.at("canopy", 66);
  const alive = m.at("alive", 80);
  const fig = (p.beat.params as P).fig ?? {};
  // under the canopy he comes down at about 6 m/s; his harness is 1 m above his boots
  const h = Math.max(0, lerp(8.5, 0, k01(f, comes - 6, alive - comes + 6, (x) => x)));
  const down = k01(f, alive, 4);
  const settle = k01(f, alive, 40, (x) => 1 - Math.pow(1 - x, 2));
  const knees = 0.25 * Math.max(0, Math.sin(Math.min(1, Math.max(0, f - alive) / 14) * Math.PI));
  const sway = (0.12 * Math.sin(f / 13) + 0.22 * k01(f, canopy, 14) * Math.cos((f - canopy) / 9)) * (1 - down);
  const harness: V3 = [LAND[0], LAND[1] + 1.0 + h - 0.12 * knees, LAND[2]];
  // the jet's last few feet before it meets the field
  const jetY = lerp(13, 1.2, k01(f, left, Math.max(6, hits - left), (x) => x * x));
  const keys = f < comes
    ? [shot(0, [-2, 3.6, -60], [0.03, 0.004, 1], 120, 26), shot(comes - 1, [-2.4, 3.6, -60], [0.03, 0.004, 1], 114, 26)]
    : [shot(comes, [harness[0], harness[1] + 2.6, harness[2]], [0.14, 0.15, 0.98], 16, 38, { cut: true }),
       shot(alive, [harness[0], harness[1] + 2.4, harness[2]], [0.16, 0.13, 0.98], 15, 38),
       shot(m.end, [LAND[0], 2.4, LAND[2]], [0.2, 0.12, 0.97], 12.5, 38)];
  return (
    <FieldStage f={f} alt={0} crowd={false} overlay={<IllTag />} dof={f < comes ? 0.02 : 0.06}>
      <Camera3D keys={keys} seed="v101-hit" />
      <Focus at={f < comes ? [BOARD[0], 2.8, BOARD[2]] : harness} range={f < comes ? 260 : 14} />
      <BaseBoard at={BOARD} label="SECONDS AFTER HE LEFT IT" text={fig.time ?? ""} k={k01(f, seconds, 16)} />
      {/* far off, the empty jet sinking its last few feet, gone into the dust as it hits */}
      {f < hits + 3 && <Jet f={f + 500} hit={left} at={[CRASH[0] - 30 + 0.35 * f, jetY, CRASH[2]]} nose={0.3} canopy={2.5} seat={false} burner={0.2} />}
      <Dust k={k01(f, hits, 70, (x) => x)} f={f} />
      {/* he swings under the open canopy (both pivot at the harness); on the grass the canopy goes over behind him */}
      <group position={harness} rotation-z={sway}>
        <group rotation-z={0.95 * settle} position={[0, 0, 0]}>
          <group position={[0, 7.5 - 1.6 * settle, 0]}>
            <Chute open={1 - 0.55 * settle} r={4.2} to={[0, -(7.5 - 1.6 * settle) + 1.3, 0]} a="#f4f4f0" b="#ff7a1a" f={f} />
          </group>
        </group>
        <group position={[0, -0.02, 0]} rotation-y={0.5}><Pilot hang={1 - 0.15 * knees} detail /></group>
      </group>
    </FieldStage>
  );
};
export default Hit;
