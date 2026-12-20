// WetDry: "राज़ है दिल्ली का मौसम: बारिश भिगोती है, धूप सुखा देती है।"
// The whole pillar slice under a dark cloud, the pillar model behind: "बारिश": the cloud rains real streaks on it;
// "भिगोती": a water film spreads and drops bead; "धूप": the cloud slides off, the sun breaks out and warm light floods
// the top; "सुखा": the water steams off; then rain and sun flick past again and again, the light switching.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { IronSlice, Rain, Steam, SunCloud, WaterOnTop } from "../../three/daylight/pillar";
import { Punch } from "../../three/daylight/howrah";
import { Placed, camAt, k01 } from "./props";

const W = 1.5, D = 0.9, H = 1.6;

const WetDry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const raaz = m.at("राज़", 9);
  const baarish = m.at("बारिश", 30);
  const bhigoti = m.at("भिगोती", 45);
  const dhoop = m.at("धूप", 70);
  const sukha = m.at("सुखा", 85);
  // after "सुखा": wet and dry flick past, every 7 frames
  const cyc = f > sukha + 10 ? Math.floor((f - sukha - 10) / 7) % 2 : -1;
  const rainK = cyc === 0 ? 0.8 : cyc === 1 ? 0 : k01(f, baarish - 6, 8) * (1 - k01(f, dhoop, 8));
  const sunK = cyc === 0 ? 0.2 : cyc === 1 ? 1 : k01(f, dhoop, 10);
  const wet = cyc === 0 ? 0.6 : cyc === 1 ? 0.1 : k01(f, bhigoti - 4, 10) * (1 - k01(f, sukha, 16));
  const cloudX = cyc === 0 ? -0.2 : cyc === 1 ? -2.6 : -0.2 - 2.4 * k01(f, dhoop - 4, 18) + 1.2 * (1 - k01(f, raaz, 20));
  const pose = camAt(f, [
    { at: 0, pos: [0.3, 2.3, 6.4], look: [0, 1.9, 0], fov: 42 },
    { at: bhigoti - 4, pos: [0.2, 2.35, 5.6], look: [0, 1.85, 0], fov: 42 },
  ], 40);
  return (
    <Placed where="top" f={f} pose={pose} rain={0.25 + 0.75 * rainK} sun={sunK}>
      <IronSlice w={W} h={H} d={D} specks={46} speck={1.4} lit={0.2} seed="pillar" slag={22} t={f} />
      <Punch f={f} hit={dhoop} at={[0, 3.4, 0]} amt={0.06}>
        <SunCloud x={cloudX} y={3.3} sun={sunK} sunAt={[0.75, 3.55, -0.6]} color="#5d656c" />
      </Punch>
      <Rain c={[cloudX - f * 0.02, 2.3, 0]} t={f} k={rainK} box={[1.5, 1.9, 1.0]} n={320} thick={1.4} />
      <WaterOnTop at={[0, H, 0]} w={W} d={D} t={f} k={wet} drops={rainK} soak={false} />
      <Steam at={[0, H, 0]} w={W} t={f} k={cyc === 1 ? 0.6 : k01(f, dhoop + 4, 10) * (1 - k01(f, sukha + 20, 14))} />
      {/* warm sun on the top, cool grey under the cloud */}
      <pointLight position={[1.6, 3.6, 2.2]} intensity={22 * sunK} distance={9} color="#ffd38a" />
      <pointLight position={[-1, 3.2, 1.5]} intensity={8 * (1 - sunK)} distance={8} color="#9fb4c8" />
    </Placed>
  );
};
export default WetDry;
