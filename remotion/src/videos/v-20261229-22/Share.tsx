// Share: "Think of the driver who brakes at the very last second: Starship does it on purpose."
// The coast road beside the landing pad just after touchdown. "driver": a pickup with its driver at the wheel speeds
// along the road toward the pad. "brakes": its brake lights flare and it skids to a stop at the very edge of the pad.
// "second": beside it the landed ship's legs flex once under its weight, steam rolling off the concrete. "Starship":
// the camera rises to the ship standing still, its bells glowing as they cool. "purpose": the camera pulls back; above
// the ship the path of its fall draws on, long and flat (the ship drawn flat all the way down), turning upright only
// at the very bottom.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, paintedMetal, Pickup, Smoke, TECH, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, cutAt, k01, keys, Pad3D, pulse, Ship, STAND_Y } from "./props";

const ROAD_Z = -32;

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const driver = m.at("driver", 2);
  const brakes = m.at("brakes", 14);
  const second = m.at("second", 32);
  const starship = m.at("starship", 44);
  const purpose = m.at("purpose", 64);
  // the pickup: fast along the road, hard braking from "brakes" to a stop at x = -26 (the pad's edge)
  const x = keys(f, [[0, -46], [brakes, -34], [brakes + 16, -24]], (t) => 1 - (1 - t) * (1 - t));
  const pitch = 0.06 * pulse(f, brakes + 10, 8);
  const flex = 0.5 * pulse(f, second + 3, 6);
  const path = k01(f, purpose - 2, 26);
  // the fall path: straight down from high above, little flat ships along it, upright only at the bottom
  const line: V3[] = Array.from({ length: 30 }, (_, i) => [0, 260 - i * 7.3, 0]);
  const A: Record<string, CamAnchor> = {
    truck: { look: [-26, 4, -31], dir: [-1, 0.16, -0.3], d: 40 },
    ship: { look: [0, STAND_Y + 6, 0], dir: [-0.5, 0.15, 1], d: 84 },
    pad: { look: [0, 64, 0], dir: [-0.5, 0.1, 1], d: 112 },
  };
  return (
    <Pad3D f={f}>
      <Camera3D keys={cutAt(camKeys(p, A), p.beat.events.starship ?? -1)} seed="v2922-share" />
      <Focus at={f < starship ? [x, 1.5, ROAD_Z] : A.ship!.look} range={30} />
      <Ship hit={[second]} at={[0, STAND_Y - flex, 0]} up={1} yaw={-0.3} ship={{ f, legs: 1, hot: [0.6 * (1 - k01(f, starship, 30)), 0.6 * (1 - k01(f, starship, 30)), 0], scorch: 0.7 }} />
      <Smoke frame={f + 40} at={[0, 0.5, 0]} height={14} width={30} count={26} life={110} color="#e9eef2" opacity={0.55} seed="shst" wind={[0.6, 0, 0.3]} />
      <group position={[x, 0, ROAD_Z]} rotation-z={-pitch}>
        <Pickup brake={k01(f, brakes - 2, 4)} spin={x * 2.4} />
        {/* the driver at the wheel */}
        <mesh position={[0.7, 1.85, 0.4]} material={paintedMetal("#2b3a55")}><capsuleGeometry args={[0.2, 0.35, 6, 10]} /></mesh>
        <mesh position={[0.75, 2.25, 0.4]} material={paintedMetal("#c89a78")}><sphereGeometry args={[0.15, 12, 10]} /></mesh>
      </group>
      <GlowLine points={line} color={TECH.amber} width={6} dashed dash={4} gap={3} flow={f * 0.5} k={path} />
      {Array.from({ length: 6 }, (_, i) => {
        const y = 150 - i * 17;
        const show = path > (i + 1) / 7;
        return show ? (
          <mesh key={i} position={[0, y, 0]} rotation-z={i === 5 ? Math.PI / 4 : Math.PI / 2} material={paintedMetal("#d9dde2")}>
            <capsuleGeometry args={[1.6, 9, 4, 10]} />
          </mesh>
        ) : null;
      })}
    </Pad3D>
  );
};
export default Share;
