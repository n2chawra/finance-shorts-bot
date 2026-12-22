// Unchai: "इसीलिए सवाई जय सिंह ने इसे, इमारत जितना ऊँचा बनवाया।"
// The small brass sundial in the foreground, the giant wall behind (on "सवाई"); "जय": a stone plaque by the path names
// Sawai Jai Singh II; "इमारत": the camera pulls back as a seven-storey block of flats is built beside the wall, floor
// dropping onto floor; "ऊँचा": the wall's top stands level with the block's roof, the sundial a speck below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { edgeAt, SY, Visitor, Punch, Cam, camAt, FlatsBlock, GardenSundial, k01, motion, Plaque, SamratYantra, World } from "./props";

const Unchai: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sawai = m.at("सवाई", 20);
  const jay = m.at("जय", 29);
  const imarat = m.at("इमारत", 55);
  const uncha = m.at("ऊँचा", 75);
  const top = edgeAt(SY.H);
  const pose = camAt(f, [
    { at: 0, pos: [-24.6, 1.35, 24.8], look: [-14, 7, 6], fov: 46 },
    { at: sawai, pos: [-24.2, 1.4, 24.4], look: [-12, 8, 4], fov: 46 },
    { at: jay, pos: [-21.2, 1.45, 23.6], look: [-18.6, 1.15, 21.2], fov: 40 },
    { at: imarat - 4, pos: [-60, 8, 10], look: [-8, 11, -22], fov: 52 },
  ], 22);
  return (
    <World f={f} look={pose.look} shadowBox={pose.pos[1] > 5 ? 45 : 8}>
      <Cam pose={pose} />
      <Punch f={f} hit={uncha} at={pose.look} amt={0.002}><SamratYantra glowEdge={k01(f, uncha, 10) * 0.6} /></Punch>
      <GardenSundial at={[-22, -0.1, 22]} />
      <Plaque at={[-18.6, -0.3, 21.2]} rot={-0.9} text="SAWAI JAI SINGH II" sub="built the Samrat Yantra" k={k01(f, jay - 6, 12)} />
      <Visitor at={[-27, 0.1, -10]} yaw={0.5} look={[0, 20, -22]} who={1} s={1.0} />
      <Visitor at={[-26.2, 0.1, -11.2]} yaw={0.6} look={[-15, 18, -31]} who={3} />
      <Visitor at={[-18.1, -0.3, 22.5]} yaw={-1.9} look={[-18.6, 1.3, 21.2]} who={2} />
      {/* on "ऊँचा": a level line of light from the wall's top to the roof of the block */}
      <group position={[(top[0] - 15) / 2, 22.6, (top[2] - 31) / 2]} rotation-y={Math.atan2(-(-31 - top[2]), -15 - top[0])}>
        <mesh rotation-z={Math.PI / 2} scale={[1, k01(f, uncha, 12), 1]}>
          <cylinderGeometry args={[0.12, 0.12, Math.hypot(15, 31 - -top[2]), 8]} />
          <meshBasicMaterial color="#ffd75a" transparent opacity={0.9} toneMapped={false} />
        </mesh>
      </group>
      <FlatsBlock at={[-15, -0.4, -31]} rot={0.5} k={k01(f, imarat - 6, Math.max(18, uncha - imarat + 2))} />
    </World>
  );
};
export default Unchai;
