// Payoff: "यानी ये बदबू गैस की नहीं, आपकी हिफ़ाज़त की है।"
// "यानी": by the regulator the yellow specks gather into a glowing ring; "बदबू": the ring spreads into a shield of
// specks round the cylinder; "हिफ़ाज़त": the camera rises back up past the stove to the first view, the pale wisp
// curling from the regulator again (the loop into the hook).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { K, Leak, SmellRings } from "../../three/daylight/lpg";
import { Cam, camAt, FIRST, k01, LEAK, REG_CLOSE, Room } from "./props";

const Shield: React.FC<{ k: number; f: number }> = ({ k, f }) => (
  <group position={[K.cyl[0], 0.35, K.cyl[2]]}>
    {Array.from({ length: 90 }, (_, i) => {
      const a = (i / 90) * Math.PI * 2 + f * 0.01;
      const y = ((i * 37) % 90) / 90;
      const r = 0.24 + 0.02 * Math.sin(i * 3.1 + f * 0.05);
      return <mesh key={i} position={[Math.cos(a) * r, -0.3 + y * 0.75 * k, Math.sin(a) * r]} scale={0.011 * k}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffd21a" toneMapped={false} transparent opacity={k} /></mesh>;
    })}
  </group>
);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const so = m.at("यानी", 2);
  const smell = m.at("बदबू", 18);
  const safe = m.at("हिफ़ाज़त", 44);
  const ring = k01(f, so, 10) * (1 - k01(f, smell, 10));
  const shield = k01(f, smell, 14) * (1 - k01(f, m.end - 14, 12));
  const pose = camAt(f, [
    { at: 0, ...REG_CLOSE },
    { at: smell, pos: [0.3, 1.0, 0.6], look: [-0.5, 0.45, -0.88], fov: 44 },
    { at: safe, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], Math.max(20, m.end - safe - 4));
  return (
    <Room f={f} look={pose.look}>
      <Cam pose={pose} />
      <SmellRings at={[LEAK[0], LEAK[1] - 0.02, LEAK[2]]} t={f} k={ring} reach={0.15} />
      <Punch f={f} hit={smell} at={[K.cyl[0], 0.3, K.cyl[2]]} amt={0.06}><Shield k={shield} f={f} /></Punch>
      <Leak from={LEAK} t={f - m.end + 40} dir={[1, 0.15, 0.7]} fall={0.35} wisp={0.3 + 0.7 * k01(f, safe, 20)} specks={0.4 * k01(f, safe, 20)} />
    </Room>
  );
};
export default Payoff;
