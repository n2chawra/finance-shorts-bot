// Payoff: "सदियों में ये परत बस {fact2} मिलीमीटर बढ़ी है।"
// The pillar slice's top, whole across the frame, the pillar model behind: "सदियों": seasons flicker sun and rain over
// it; "परत": the dark layer on top lights; "बस": a hair slides in on the slice's face right beside the layer, and the
// layer is thinner than the hair; "मिलीमीटर": the tag drops from above and lands; "बढ़ी": the layer grows a sliver and
// stops, the camera holding.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CutFrom, DenseLayer, IronSlice } from "../../three/daylight/pillar";
import { WallBoard } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { Bench, Cam, camAt, k01 } from "./props";

type Params = { fig?: { film?: string } };
const W = 1.5, D = 0.9, H = 1.6, MAG = 1.6;
const PAPER = 0.1 * MAG; // a sheet of paper is about 0.1 mm

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const film = (p.beat.params as Params).fig?.film ?? "";
  const sadiyon = m.at("सदियों", 2);
  const parat = m.at("परत", 30);
  const bas = m.at("बस", 50);
  const mm = m.at("मिलीमीटर", 70);
  const badhi = m.at("बढ़ी", 85);
  const cyc = f >= sadiyon && f < parat ? Math.floor((f - sadiyon) / 4) % 2 : -1;
  const thick = 0.05 * MAG + 0.012 * k01(f, badhi, 16);
  const hairIn = k01(f, bas - 2, 14);
  const fall = k01(f, mm - 10, 12);
  const tagY = H + 0.98 + 1.4 * (1 - fall) + (f > mm + 2 ? Math.sin(Math.min(1, (f - mm - 2) / 10) * Math.PI) * 0.05 : 0);
  const pose = camAt(f, [
    { at: 0, pos: [0.3, 2.2, 5.0], look: [0, 1.75, 0], fov: 40 },
    { at: bas - 8, pos: [0.15, 1.95, 3.4], look: [0, 1.8, 0], fov: 38 },
  ], 40);
  return (
    <Bench f={f} look={pose.look}>
      <Cam pose={pose} />
      <pointLight position={[1.4, 3.4, 2.2]} intensity={cyc === 1 ? 26 : 0} distance={8} color="#ffd38a" />
      <pointLight position={[-1, 3.0, 2.0]} intensity={cyc === 0 ? 14 : 0} distance={8} color="#8fb0cc" />
      <CutFrom kind="pillar" at={[-0.45, 1.4, -1.3]} s={0.32} to={[[-W / 2, H, -D / 2], [W / 2, H, -D / 2]]} k={1} t={f} />
      <IronSlice w={W} h={H} d={D} specks={30} speck={1.4} rise={1} lit={0.2} t={f} seed="pillar" slag={22} />
      <Punch f={f} hit={badhi} at={[0, H, 0]} amt={0.12}>
        <DenseLayer at={[0, H, 0]} w={W} d={D} k={1} thick={thick} glowK={0.15 + 0.85 * k01(f, parat, 8) * (1 - 0.6 * k01(f, bas + 20, 10)) + 0.6 * k01(f, badhi, 6) * (1 - k01(f, badhi + 14, 10))} />
      </Punch>
      {/* a sheet of paper (about 0.1 mm) slides in edge-on and lies on the layer: twice as thick as the whole skin */}
      <group position={[0.35 + 2.2 * (1 - hairIn), H + thick + PAPER / 2 + 0.004, 0]}>
        <mesh castShadow><boxGeometry args={[0.8, PAPER, D * 0.9]} /><meshStandardMaterial color="#f6f3ea" roughness={0.9} /></mesh>
        <mesh position={[0, 0, D * 0.45 + 0.002]}><planeGeometry args={[0.8, PAPER * 0.4]} /><meshBasicMaterial color="#d9d3c4" /></mesh>
      </group>
      {/* two ticks on the slice's face marking each thickness, the hair's and the layer's */}
      {hairIn > 0.9 && <mesh position={[-0.02, H + thick + PAPER / 2, D / 2 + 0.09]}><planeGeometry args={[0.03, PAPER]} /><meshBasicMaterial color="#ffd25a" toneMapped={false} /></mesh>}
      {hairIn > 0.9 && <mesh position={[-0.02, H + thick / 2, D / 2 + 0.09]}><planeGeometry args={[0.03, thick]} /><meshBasicMaterial color="#ffd25a" toneMapped={false} /></mesh>}
      {f >= mm - 10 && <WallBoard at={[0.12, tagY, -0.2]} w={0.8} label="LAYER" text={`${film} mm`} k={1} />}
    </Bench>
  );
};
export default Payoff;
