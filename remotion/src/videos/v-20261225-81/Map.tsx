// Map: "and on a live X-ray every artery lights up white, except one pinch."
// The live X-ray of the heart. "live": the picture flashes on. "every": the white dye fills the arteries
// branch by branch. "except": one branch stays a thread. "pinch" (close): a ring writes on round the thin spot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Catheter, Focus, GlassHeart, glow } from "../../three/index";
import { BlueStage, camKeys, CATH_R, Flash, HEART, HEARTA, k01, Label3D, q, XrayTag } from "./props";

const Map: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const live = m.at("live", 6), every = m.at("every", 30), except = m.at("except", 70), pinch = m.at("pinch", 95), white = m.at("white", 55);
    const ring = k01(f, pinch, 14);
  const P = HEART.plaque;
  return (
    <BlueStage f={f} overlay={<><XrayTag /><Flash f={f} at={live} color="#cfe0ff" o={0.3} /></>} motes={[0, 0.2, 0]} spread={1.4} warm={[0.2, 0.6, 1.2]}>
      <Camera3D keys={camKeys(p, HEARTA)} seed="map" drift={0.003} />
      <Focus at={f < pinch ? HEARTA.xray!.look : P} range={1.2} />
      <GlassHeart f={f + 9} hit={pinch} narrow={1} xray={1} dye={0.25 + 0.75 * k01(f, every, except - every + 10)} />
      <Catheter id="map" points={HEART.path} draw={1} r={CATH_R} color="#ffffff" />
      {ring > 0.02 && (
        <mesh position={[P[0], P[1], P[2] + 0.06]} material={glow("#ffc24a", 0.95)} userData={{ noClip: true }}>
          <torusGeometry args={[0.09, 0.008, 8, 48, Math.PI * 2 * q(ring, 30)]} />
        </mesh>
      )}
      <Label3D at={[-0.25, -0.1, 0.35]} offset={[-0.3, -0.25, 0.1]} text="ARTERIES" start={white} end={pinch} px={60} color="#f4f8ff" align="right" dot={0.05} />
      <Label3D at={P} offset={[0.22, -0.12, 0.1]} text="THE PINCH" start={pinch + 6} px={64} color="#ffc24a" dot={0.05} />
    </BlueStage>
  );
};
export default Map;
