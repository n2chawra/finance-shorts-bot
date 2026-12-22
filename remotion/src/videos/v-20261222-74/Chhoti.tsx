// Chhoti: "पर छोटी धूपघड़ी पर, एक मिनट बस धागे जितना सरकता है।"
// A small brass garden sundial on its carved pedestal in the courtyard, the giant behind: on "छोटी" the camera comes to
// it; "धूपघड़ी": down to the dial, the style's dark shadow lying across the hour lines; "मिनट": the shadow creeps;
// "धागे": a white thread is laid along the shadow's edge, and in the minute the edge moves no wider than the thread.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch, Cam, camAt, DialShadow, dialShadowEdge, GardenSundial, k01, motion, SamratYantra, World } from "./props";

const AT: [number, number, number] = [-22, -0.1, 22];
const HA0 = -0.85;
const MINUTE = (2 * Math.PI) / (24 * 60);

const Chhoti: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chh = m.at("छोटी", 15);
  const dhoop = m.at("धूपघड़ी", 24);
  const min = m.at("मिनट", 55);
  const dhaga = m.at("धागे", 67);
  // one minute of the sun, pressed into the beat after "मिनट"
  const ha = HA0 + MINUTE * k01(f, min, Math.max(20, m.end - min));
  const top: [number, number, number] = [AT[0], AT[1] + 1.01, AT[2]];
  const edge = dialShadowEdge(AT, HA0);
  const mid: [number, number, number] = [(edge.root[0] + edge.tip[0]) / 2, edge.root[1], (edge.root[2] + edge.tip[2]) / 2];
  const pose = camAt(f, [
    { at: 0, pos: [AT[0] - 2.6, 1.7, AT[2] + 2.8], look: [AT[0], 0.85, AT[2]], fov: 40 },
    { at: dhoop + 4, pos: [AT[0] - 0.42, top[1] + 0.42, AT[2] + 0.3], look: [top[0] - 0.03, top[1], top[2] - 0.05], fov: 38 },
    { at: dhaga - 2, pos: [mid[0] - 0.2, top[1] + 0.3, mid[2] + 0.22], look: mid, fov: 36 },
  ], 22);
  const lay = k01(f, dhaga - 4, 14);
  const dx = edge.tip[0] - edge.root[0], dz = edge.tip[2] - edge.root[2];
  const len = Math.hypot(dx, dz) * 1.05;
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={pose.pos[1] > 1.6 ? 6 : 1.5}>
      <Cam pose={pose} />
      <GardenSundial at={AT} />
      <DialShadow at={AT} ha={ha} />
      <Punch f={f} hit={dhaga} at={pose.look} amt={0.002}><SamratYantra /></Punch>
      {/* the thread: laid from above along the shadow's edge, settling onto the brass */}
      {lay > 0.01 && (
        <group position={[mid[0], mid[1] + 0.0015 + (1 - lay) * 0.05, mid[2]]} rotation-y={Math.atan2(-dz, dx)}>
          <mesh rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.001, 0.001, len * (0.4 + 0.6 * lay), 6]} />
            <meshStandardMaterial color="#f7f3ea" roughness={0.7} />
          </mesh>
        </group>
      )}
    </World>
  );
};
export default Chhoti;
