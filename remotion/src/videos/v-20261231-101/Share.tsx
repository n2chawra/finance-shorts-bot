// Share: "Whoever in your family takes the kids to air shows has stood at a crowd line like the one he steered away from."
// At the air show fence by the runway on a bright day, just behind one family: on "family" they lean back to look up;
// on "kids" the girl on her dad's shoulders points up; on "shows" a Thunderbirds jet runs in low along the runway
// trailing white smoke and the camera pans up with it; on "stood" the parents lean on the rail; on "line" the camera
// drifts down along the fence, families all the way along it; on "steered" the jet turns away from the crowd, its smoke
// curving off behind it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type V3 } from "../../three/index";
import { Visitor } from "../../three/daylight/blackbirdramp";
import { bump, CrowdLine, FieldStage, IllTag, Jet, k01, lerp } from "./props";

/** the jet's path over the runway (world, ground at y = 0): in along +x, then on "steered" turning off toward +z */
function path(fr: number, shows: number, steered: number): { p: V3; yaw: number; roll: number } {
  const s = (fr - (shows - 26)) / 30; // seconds since it came in
  const turn = Math.max(0, (fr - steered) / 30);
  const x = -110 + 62 * s - 18 * turn * turn;
  const z = 12 + 34 * turn * turn;
  const yaw = -Math.atan2(68 * turn, 62 - 36 * turn);
  return { p: [x, 34 + 4 * turn, z], yaw, roll: 0.9 * Math.min(1, turn * 2.5) };
}

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const family = m.at("family", 6);
  const kids = m.at("kids", 20);
  const shows = m.at("shows", 36);
  const stood = m.at("stood", 56);
  const line = m.at("line", 70);
  const steered = m.at("steered", 80);
  const lean = 0.1 * k01(f, family, 14) - 0.06 * k01(f, stood, 16);
  const jet = path(f, shows, steered);
  const seen = f >= shows - 26;
  // behind the family at the rail; pan up with the jet as it runs in; on "line" drift along the fence and down to the
  // families; on "steered" tilt back up to the jet turning away
  const pos: V3 = [lerp(1.6, 9, k01(f, line, 40)), lerp(2.3, 3.2, k01(f, line, 40)), lerp(-48.5, -50, k01(f, line, 40))];
  const restLook: V3 = [0.4, 3.2, -36];
  const lineLook: V3 = [16, 2.2, -41];
  const toJet = k01(f, shows - 4, 18) * (1 - k01(f, line, 24)) + k01(f, steered - 4, 20);
  const base = f < line ? restLook : lineLook;
  const look: V3 = [lerp(base[0], jet.p[0], toJet), lerp(base[1], jet.p[1], toJet), lerp(base[2], jet.p[2], toJet)];
  const keys = [{ f, pos, look, fov: 50 }];
  return (
    <FieldStage f={f} alt={0} slide={-150} crowd={false} overlay={<IllTag />} dof={0.03}>
      <Camera3D keys={keys} seed="v101-share" />
      <Focus at={[0, 2, -41]} range={40} />
      {/* families all along the fence */}
      <CrowdLine f={f} hit={[family, stood]} z={-40} n={34} x0={-60} span={120} point={k01(f, kids + 10, 14)} />
      {/* the family: mum, dad with the girl on his shoulders, the boy at the rail; they face the runway (+z) */}
      <group position={[0, 0, -41.4]}>
        <group position={[-0.7, 0, 0]} rotation={[0, -Math.PI / 2, lean]}><Visitor coat="#b8483a" /></group>
        <group position={[0.35, 0, -0.1]} rotation={[0, -Math.PI / 2, lean]}>
          <Visitor coat="#2b3c5a" />
          <group position={[0, 1.5 + 0.04 * Math.max(0, bump(f, kids)), 0]}><Visitor coat="#e2c25a" kid point={k01(f, kids, 10, (x) => 1 - Math.pow(1 - x, 3))} /></group>
        </group>
        <group position={[1.2, 0, 0.15]} rotation={[0, -Math.PI / 2, lean * 0.6]}><Visitor coat="#3f7a52" kid point={0.6 * k01(f, shows, 12)} /></group>
      </group>
      {seen && (
        <group>
          <group position={jet.p} rotation={[jet.roll, jet.yaw, 0.04, "YXZ"]}>
            <Jet f={f} hit={shows} nose={0} canopy={0} burner={0.8} />
          </group>
          {/* white smoke laid along the path it flew, so the curve of the turn stays in the sky */}
          {Array.from({ length: 64 }, (_, i) => {
            const fr = f - 2 - i * 1.1;
            if (fr < shows - 26) return null;
            const w = path(fr, shows, steered);
            const q = w.p;
            const age = i / 64;
            return (
              <mesh key={i} position={[q[0] - 7 * Math.cos(w.yaw), q[1] + 0.6, q[2] + 7 * Math.sin(w.yaw)]}>
                <sphereGeometry args={[0.9 + 2.2 * age, 10, 8]} />
                <meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.75 * (1 - age)} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      )}
    </FieldStage>
  );
};
export default Share;
