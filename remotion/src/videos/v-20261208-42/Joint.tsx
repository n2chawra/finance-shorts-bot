// Joint (3D, under the deck inside the steel truss): one joint where the top chord, diagonals and vertical meet between
// two riveted gusset plates; the deck's underside above, the other truss bays fading into the evening haze.
//   joint  the camera drops down past the deck edge to the joint; the beams light one by one; JOINT; close on the
//          riveted plate; GUSSET PLATE;
//   turn   the joint quiet under flickering traffic shadows; HELD FOR DECADES; the light turns orange; load arrows press
//          down on the top chord; the plates warm grey to amber and bow outward.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, GussetJoint, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, moments, Over, RED } from "./ui";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const ABOVE: Pose = { pos: [5.5, 0.9, 11], look: [0, -0.6, 0], fov: 50 };
const MED: Pose = { pos: [3.2, 0.6, 8.2], look: [0, -0.5, 0], fov: 48 };
const CLOSE: Pose = { pos: [1.4, -0.1, 4.6], look: [0, -0.4, 0.3], fov: 46 };

const Joint: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "joint";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  let keys: CamKey[], hot = 0, bow = 0, load = 0, warm = 0;
  if (mode === "joint") {
    hot = 0.25 * cue(t, e("beams"), 8) * (1 - cue(t, e("plates") - 2, 8));
    keys = [k(ABOVE, 0), k(MED, Math.max(16, e("under") + 6)), k(MED, e("plates") - 6), k(CLOSE, e("plates") + 10), k(CLOSE, e("gussets") + 2), k(MED, e("gussets") + 18), k(MED, end + 10)];
  } else {
    warm = cue(t, e("evening"), 20);
    load = cue(t, e("weight") - 2, 12);
    hot = 0.75 * cue(t, e("sat") - 2, 24);
    bow = 0.7 * cue(t, e("above") - 2, 20);
    keys = [k(MED, 0), k(MED, e("weight") - 6), k(CLOSE, e("weight") + 12), k(CLOSE, e("above") - 2), k(MED, e("above") + 16), k(MED, end + 10)];
  }
  const shadow = 0.5 + 0.5 * Math.sin(t / 5);
  return (
    <DisasterStage look="chalk" floor={false} dof={1} shadowBox={10} light={0.9}
      backdrop={{ top: warm > 0.5 ? "#6a4a3a" : "#4b5a6c", bottom: warm > 0.5 ? "#e49a62" : "#a9b4bd", glow: "rgba(255,190,130,0.10)" }}
      overlay={
        <Over t={t}>
          {mode === "joint" && <Chip t={t} at={e("joints")} text="JOINT" top={310} size={56} />}
          {mode === "joint" && <Chip t={t} at={e("gussets")} text="GUSSET PLATE" top={410} size={56} color={AMBER} border={AMBER} />}
          {mode === "turn" && <Chip t={t} at={e("decades")} text="HELD FOR DECADES" top={310} size={52} />}
          {mode === "turn" && <Chip t={t} at={e("weight")} text="GRAVEL ABOVE" top={410} size={56} color={RED} border={RED} hit={e("above")} />}
        </Over>
      }>
      <ambientLight intensity={0.6} color="#c9c2b6" />
      <directionalLight position={[-6, 8, 10]} intensity={1.6 + 0.6 * warm} color={warm > 0.5 ? "#ffb070" : "#fff0dc"} castShadow />
      <Camera3D keys={keys} frame={t} drift={0.03} />
      <Focus at={[0, -0.4, 0.3]} range={8} />
      {/* the deck's underside above the joint, with stringers, and traffic shadows passing over */}
      <mesh position={[0, 1.15, -1.5]}><boxGeometry args={[30, 0.6, 9]} /><meshStandardMaterial color="#8d8a83" roughness={0.95} /></mesh>
      {[-3, -1.5, 0, 1.5].map((z) => <mesh key={z} position={[0, 0.7, z]}><boxGeometry args={[30, 0.3, 0.2]} /><meshStandardMaterial color="#5f7a70" roughness={0.6} metalness={0.4} /></mesh>)}
      <mesh position={[((t * 0.12) % 14) - 7, 0.84, 0.2]}><boxGeometry args={[1.4, 0.02, 2]} /><meshBasicMaterial color="#000000" transparent opacity={0.18 * shadow} /></mesh>
      <GussetJoint hot={hot} bow={bow} load={load} f={t} />
      {/* the next bays of the truss, fading back */}
      {[-6, 6].map((x) => <mesh key={x} position={[x, -1.6, 0]}><boxGeometry args={[0.4, 3.6, 0.4]} /><meshStandardMaterial color="#6f8a80" roughness={0.6} metalness={0.4} /></mesh>)}
      <mesh position={[0, -3.9, 0]}><boxGeometry args={[30, 0.6, 0.6]} /><meshStandardMaterial color="#6f8a80" roughness={0.6} metalness={0.4} /></mesh>
    </DisasterStage>
  );
};
export default Joint;
