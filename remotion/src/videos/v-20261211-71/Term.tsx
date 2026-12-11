// Term: "नाम है एथिल मरकैप्टन, और ये गैस के साथ सिलेंडर में भरता है।"
// "नाम": by the filling carousel, a yellow drop hangs in the light and a green check pin pops onto it; "एथिल": the
// term writes on beside it; "गैस": the carousel turns and the filling head comes down on a red cylinder; "सिलेंडर":
// the cylinder turns see-through: liquid gas rises in it and yellow specks spread through the liquid and the vapour.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { Carousel } from "../../three/daylight/lpg";
import { TermPin } from "../../three/daylight/termpin";
import { Cam, camAt, k01, Yard } from "./props";

type Params = { term?: string };

const Term: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const term = (p.beat.params as Params).term ?? "";
  const name = m.at("नाम", 2);
  const ethyl = m.at("एथिल", 14);
  const gas = m.at("गैस", 50);
  const cyl = m.at("सिलेंडर", 70);
  const turn = 0.6 * (1 - k01(f, gas - 14, 14));
  const clamp = k01(f, gas, 12);
  const drop: [number, number, number] = [0.9, 2.6 + 0.04 * Math.sin(f * 0.1) - 1.6 * k01(f, gas - 8, 16), 2.4];
  const pose = camAt(f, [
    { at: 0, pos: [2.6, 3.0, 5.2], look: [0.6, 2.4, 2.2], fov: 42 },
    { at: ethyl, pos: [2.2, 2.9, 4.4], look: [1.1, 2.5, 2.3], fov: 40 },
    { at: gas, pos: [2.4, 2.6, 6.4], look: [0, 1.5, 1.8], fov: 44 },
    { at: cyl, pos: [1.2, 1.9, 4.6], look: [0, 1.25, 2.0], fov: 40 },
  ], 18);
  return (
    <Yard f={f} look={pose.look} focus={f > cyl ? [0, 1.2, 2.0] : [0.9, 2.5, 2.4]}>
      <Cam pose={pose} />
      <mesh position={[0, 0, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#a9a399" roughness={0.9} /></mesh>
      <Punch f={f} hit={gas} at={[0, 0.5, 2]} amt={0.03}><Carousel t={f} turn={turn} clamp={clamp} heroSee={k01(f, cyl, 12)} heroLevel={0.15 + 0.6 * k01(f, cyl, 40)} heroSpecks={k01(f, cyl + 8, 24)} /></Punch>
      {f < gas + 24 && (
        <mesh position={drop} scale={0.09 * (1 - k01(f, gas + 8, 14)) + 0.001}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#ffd21a" emissive="#c99a00" emissiveIntensity={0.6} roughness={0.2} /></mesh>
      )}
      <TermPin at={drop} term={term} start={name} end={gas - 4} offset={[-0.9, 0.5, 0]} f={f} />
    </Yard>
  );
};
export default Term;
