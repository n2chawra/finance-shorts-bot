// Width: "रंग बताता है, अंदर की नली कितनी चौड़ी है।"
// "रंग": the three standing cannulas turn their tube ends to face the camera; "नली": each tube is sliced and its
// round opening shows end-on, small, middle, wide; "चौड़ी": a ring grows round each opening, the orange widest.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CANNULA } from "../../three/daylight/cannula";
import { Bay, Cam, camAt, k01, TRAY } from "./props";

const COLS = [CANNULA.blue, CANNULA.green, CANNULA.orange];
// relative bore of the usual 22G, 18G and 14G tubes (drawn, not printed)
const BORE = [0.6, 1.0, 1.6];

const Width: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const col = m.at("रंग", 2);
  const tube = m.at("नली", 26);
  const wide = m.at("चौड़ी", 48);
  const turn = k01(f, col, 14);
  const slice = k01(f, tube, 10);
  const ring = k01(f, wide, 14);
  const c: [number, number, number] = [TRAY[0], TRAY[1] + 0.09, TRAY[2]];
  const pose = camAt(f, [
    { at: 0, pos: [c[0], c[1] + 0.38, c[2] + 0.62], look: [c[0], c[1] - 0.03, c[2]], fov: 42 },
    { at: tube, pos: [c[0], c[1] + 0.3, c[2] + 0.5], look: [c[0], c[1] - 0.02, c[2]], fov: 40 },
    { at: wide, pos: [c[0], c[1] + 0.4, c[2] + 0.66], look: [c[0], c[1] - 0.03, c[2]], fov: 44 },
  ], 16);
  return (
    <Bay f={f} look={pose.look}>
      <Cam pose={pose} />
      {COLS.map((col, i) => {
        const x = c[0] - 0.12 + i * 0.12;
        const r = 0.011 * BORE[i]!;
        return (
          <Punch key={i} f={f} hit={wide} at={[x, c[1], c[2]]} amt={0.1}>
            <group position={[x, c[1], c[2]]} rotation-x={(1 - turn) * -Math.PI / 2}>
              {/* the hub seen from the front, the tube's cut end toward the camera */}
              <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.03, 0.026, 0.05, 32]} /><meshStandardMaterial color={col} roughness={0.35} /></mesh>
              <mesh position={[0, 0, 0.026]} rotation-x={Math.PI / 2}><cylinderGeometry args={[r + 0.004, r + 0.004, 0.02 + 0.03 * (1 - slice), 32]} /><meshStandardMaterial color="#eef3f6" roughness={0.25} /></mesh>
              <mesh position={[0, 0, 0.037 + 0.015 * (1 - slice)]}><circleGeometry args={[r, 32]} /><meshBasicMaterial color="#1a2230" toneMapped={false} /></mesh>
              {ring > 0 && <mesh position={[0, 0, 0.04 + 0.015 * (1 - slice)]} scale={ring}><ringGeometry args={[r + 0.004, r + 0.007, 40]} /><meshBasicMaterial color={col} toneMapped={false} /></mesh>}
            </group>
          </Punch>
        );
      })}
    </Bay>
  );
};
export default Width;
