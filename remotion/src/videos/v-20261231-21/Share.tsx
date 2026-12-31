// Share: "Whoever shovels snow at your house knows it's the lifting that wears you out."
// A snowy driveway at dusk in front of a house. "whoever": a person in a winter coat pushes a shovel into the snow.
// "snow": the shovel scoops a load. "house": the porch light comes on behind them. "lifting": close: they heave the full
// shovel up, straining. "wears": wide: they stop and catch their breath, the shovel resting, a puff of breath in the cold.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, mat, Motes, Stage3D, type CamAnchor, type V3 } from "../../three/index";
import { SnowShovel, SnowYard, Worker3D } from "../../three/Bagger";
import { camKeys, k01, lerp, lerpV } from "./props";

type Pose = { lean: number; r: V3; l: V3; load: number };
const PUSH: Pose = { lean: 0.1, r: [0.1, 0, 0.25], l: [0, -0.3, 0.55], load: 0 };
const SCOOP: Pose = { lean: 0.14, r: [0.1, -0.02, 0.27], l: [0, -0.32, 0.58], load: 1 };
const LIFT: Pose = { lean: -0.12, r: [0.12, 0.12, 0.18], l: [0.02, 0.36, 0.5], load: 1 };
const REST: Pose = { lean: 0, r: [0.15, 0.25, 0.2], l: [0.15, -0.2, 0.25], load: 0 };
const mix = (a: Pose, b: Pose, k: number): Pose => ({ lean: lerp(a.lean, b.lean, k), r: lerpV(a.r, b.r, k), l: lerpV(a.l, b.l, k), load: lerp(a.load, b.load, k) });

const A: Record<string, CamAnchor> = {
  // the whole person and the blade on the snow in front of them
  person: { look: [0.25, 0.85, -2.1], dir: [0.5, 0.2, 1], d: 4.8 },
  // close on the heave: the loaded blade and the arms and shoulders lifting it, the face straining
  shovel: { look: [0.1, 1.15, -2.2], dir: [0.7, 0.18, 1], d: 4.2 },
  driveway: { look: [1.2, 1.9, -3.6], dir: [0.45, 0.25, 1], d: 5.6 },
};

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const whoever = m.at("whoever", 2);
  const snow = m.at("snow", 20);
  const house = m.at("house", 34);
  const lifting = m.at("lifting", 56);
  const wears = m.at("wears", 74);
  // the pose through the line: push in, scoop, heave, rest
  let pose: Pose;
  if (f < snow) pose = mix(REST, PUSH, k01(f, whoever - 4, 10));
  else if (f < lifting - 2) pose = mix(PUSH, SCOOP, k01(f, snow, 8));
  else if (f < wears + 6) pose = mix(SCOOP, LIFT, k01(f, lifting - 2, 8));
  else pose = mix(LIFT, { ...REST, load: 0 }, k01(f, wears + 6, 14));
  const strain = f >= lifting && f < wears + 6 ? 0.012 * Math.sin(f * 2.1) : 0;
  const r: V3 = [pose.r[0], pose.r[1] + strain, pose.r[2]];
  const l: V3 = [pose.l[0], pose.l[1] + strain, pose.l[2]];
  const z = -3.2 + 0.25 * k01(f, whoever, 18);
  const porch = k01(f, house, 8);
  const puff = f >= wears ? k01(f, wears + 4, 20, (t) => t) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#0d1730", bottom: "#41557e", glow: "rgba(160,190,255,0.10)" }} floor={false} shadowBox={7} bloom={0.6} dof={0.3} blur={0.5} light={0.5} keyFrom={[-4, 6, 5]} rim="#9cc4ff" threshold={0.9}
        fog={{ color: "#2b3a5c", near: 10, far: 40 }}>
        <hemisphereLight args={["#9fb8e8", "#2a2f3c", 0.5]} />
        <directionalLight position={[-6, 7, 4]} intensity={0.9} color="#a9c2ff" castShadow />
        <Motes f={f} spec={{ c: [0, 2, -2], r0: 0.5, r1: 8, size: 0.012, n: 160, color: "#dfe8ff", seed: "snow-air" }} />
        <Camera3D keys={camKeys(p, A, 34, 24)} seed="v3121-share" drift={0.004} />
        <Focus at={f < lifting ? [0.2, 1.0, z + 0.5] : [0.05, 1.2, z + 1.0]} range={1.5} />
        <SnowYard t={f} porch={porch} cleared={2.8 + 0.3 * k01(f, whoever, 18)} />
        <Worker3D position={[0, 0, z]} rotation-y={0.25} coat="#7a2f2f" trousers="#23262e" hat="beanie" hatColor="#2d4a7a" lean={pose.lean} hands={[r, l]} turn={f >= wears ? 0.3 : 0}>
          <SnowShovel grip={r} end={l} load={pose.load} hit={[snow, lifting]} f={f} />
          {puff > 0.02 && puff < 0.98 && [0, 1, 2].map((i) => (
            <mesh key={i} position={[0.02 * i, 0.76 + 0.05 * i * puff, 0.2 + 0.25 * puff + 0.06 * i]} scale={0.05 + 0.12 * puff} material={mat("white", "#eef3ff", { transparent: true, opacity: Math.round((0.5 * (1 - puff)) * 20) / 20, roughness: 1 })}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
          ))}
        </Worker3D>
      </Stage3D>
    </Freeze>
  );
};
export default Share;
