// Tank: "The tail tank fills, with {fact4} pumps of its own, and the fuel keeps flowing the whole way as the plane speeds up."
// From behind and above the tail, its skin and fin see-through, the tail tank glowing under the fin's root (medium):
// "fills": a surge of fuel and the level jumps; "pumps": close on the tank as its four pumps light one by one, the count
// beside them; "own": they pulse together; "fuel"/"flowing": the level keeps climbing; "whole": the camera pulls back to
// the whole plane, the stream racing the full length of the belly; "speeds": the cloud sea streams faster and the shock
// cone tightens.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CONC, FigLabel3D, Focus, Label3D, TECH, type CamKey } from "../../three/index";
import { IllTag, k01, pose, pulse, REAR, Sky } from "./props";

type Params = { fig?: { pumps?: string } };

const Tank: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const tail = m.at("tail", 13);
  const fills = m.at("fills", 31);
  const pumps = m.at("pumps", 61);
  const own = m.at("own", 78);
  const fuel = m.at("fuel", 105);
  const whole = m.at("whole", 136);
  const speeds = m.at("speeds", 168);
  const rp = CONC.rear;
  const tankX = (rp[0] + rp[1]) / 2;
  const n = f < pumps ? 0 : Math.min(4, 1 + Math.floor((f - pumps) / 5));
  const fov = 38;
  const T = pose([tankX + 0.8, -0.3, 0.1], REAR.dir, 11.5);
  const C = pose([tankX + 0.2, -0.25, 0.2], REAR.dir, 7.4);
  const keys: CamKey[] = [
    { f: 0, ...T, fov },
    { f: pumps - 4, ...T, fov },
    { f: pumps + 24, ...C, fov },
    { f: whole - 6, ...C, fov },
    { f: Math.min(m.end - 2, whole + 34), ...pose(REAR.look, REAR.dir, REAR.d), fov },
  ];
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[tail, fills, pumps, own, whole, speeds]} high speed={1.4 + 1.2 * k01(f, speeds, 20)} pitch={0.0 + 0.02 * k01(f, fuel, 40)}
        plane={{ see: 1, finSee: 1, shock: 0.4 - 0.12 * k01(f, speeds, 14), burn: 0.8 + 0.2 * k01(f, speeds, 10), dotR: 0.12, pumpScale: 2.2, rearPumpZ: 0.26,
          rear: 0.3 + 0.2 * k01(f, fills, 8) + 0.45 * k01(f, fills + 8, Math.max(30, m.end - fills - 8)), front: 0.45 - 0.2 * k01(f, tail, m.end),
          flow: 1, dir: 1, rearN: f >= own && f < own + 4 ? 0 : n, frontPumps: 0.7 }}
        inPlane={<mesh position={[tankX, -0.05, 0]} scale={1 + 0.25 * pulse(f, fills + 4, 8)} renderOrder={15}>
          <sphereGeometry args={[0.32, 20, 14]} />
          <meshBasicMaterial color={CONC.colors.fuel} toneMapped={false} transparent opacity={0.55 * pulse(f, fills + 4, 10)} depthTest={false} />
        </mesh>}
        overlay={<IllTag />}>
        <Camera3D keys={keys} seed="v1622-tank" />
        <Focus at={[tankX, 0, 0]} range={8} />
        <Label3D at={[tankX, 0.1, 0.2]} offset={[0, 0.3, -1.6]} text="TAIL TANK" start={tail} end={whole} px={56} color={CONC.colors.fuel} />
        {fig.pumps && <FigLabel3D fig={fig.pumps} caption="pumps" at={[tankX, 0.2, 1.4]} start={pumps} count={12} end={whole + 6} px={110} color={TECH.cyan} />}
      </Sky>
    </Freeze>
  );
};
export default Tank;
