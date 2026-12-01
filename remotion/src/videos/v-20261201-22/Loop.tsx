// Loop: "Satellite or seabed cable next? It all began with this one."
// Under the sea (wide): "Satellite": a satellite glints far above in the light from the surface; "seabed": the camera
// sinks; "next": the old cable comes into view; "began" (medium): its first red flash lights; "this": flashes race
// along it; "one": the camera settles on the cable, framed as the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, mat, SeaFloor, Stage3D, SubseaCable, TECH } from "../../three/index";
import { Flecks, SEA_BACK, SEA_FOG, k01 } from "./props";
import { HOOK_DIR, HOOK_LOOK } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sat = m.at("satellite", 2);
  const seabed = m.at("seabed", 16);
  const began = m.at("began", 40);
  const thisW = m.at("this", 52);
  const end = Math.max(m.end, thisW + 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.8, 1.2, 0], dir: [0.35, 0.2, 0.91], from: 5.2, to: 4.8, dur: Math.max(8, seabed), fov: 40 },
    { at: seabed, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, to: 3.4, dur: Math.max(12, began - seabed) },
    { at: began, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, to: 2.6, dur: Math.max(10, end - began) },
  ]);
  const flash = k01(f, began, 6);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SEA_BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={8} fog={SEA_FOG}>
        <Camera3D keys={keys} seed="v120122-loop" />
        <SeaFloor seed="hook" />
        <SubseaCable x0={-20} x1={24} f={f} speed={0.16} pulse={0.35 + 0.65 * flash} />
        {/* the satellite glinting in the light from the surface, high above */}
        {f >= sat && (
          <group position={[0.9, 2.2, -1.2]} scale={0.7 * k01(f, sat, 8) * (1 - k01(f, m.at("began", 40), 10))} rotation-z={0.3 + f * 0.01}>
            <mesh material={mat("brushed", "#d6c27a")}><boxGeometry args={[0.4, 0.4, 0.4]} /></mesh>
            {[1, -1].map((s) => (
              <mesh key={s} position={[s * 0.75, 0, 0]} material={glow("#3d8bff", 0.6)}><boxGeometry args={[1.0, 0.03, 0.35]} /></mesh>
            ))}
          </group>
        )}
        {f < m.at("began", 40) && <Label3D at={[0.9, 2.45, -1.2]} offset={[-0.1, 0.3, 0]} text="satellite" start={sat + 2} px={56} color={TECH.white} align="center" />}
        {f < m.at("began", 40) && <Label3D at={[0.2, 0.45, 0]} offset={[0, 0.3, 0]} text="seabed cable" start={seabed} px={56} color={TECH.pink} align="center" />}
        <Flecks f={f} seed="hook" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
