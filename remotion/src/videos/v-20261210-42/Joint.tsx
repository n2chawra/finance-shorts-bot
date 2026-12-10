// Joint (3D, blueprint look): one steel beam-to-column connection of the hotel's upper floors, close up: a W column,
// the beam framing into it through a shear tab and a row of bolts. Modes (params.mode):
//   bolts  the load arrows press on the beam ("held"), the column and beam lit ("Steel", "beams"), the bolts lit
//          ("bolted"), a label on the connection and the push in ("joint");
//   give   the weight presses ("weight"), the tab and bolts walk grey → amber → red ("connections"), the bolts snap
//          and the beam end drops away ("gave"), sub-boom, the beam swinging down ("way").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BoltedJoint, Camera3D, cue, DisasterStage, Focus, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, ICE, moments, Over, RED, StampHtml } from "./ui";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const MED: Pose = { pos: [2.6, 0.9, 5.6], look: [1.2, -0.1, 0], fov: 44 };
const CLOSE: Pose = { pos: [1.4, 0.4, 3.4], look: [0.7, 0, 0], fov: 44 };
const WIDE: Pose = { pos: [3.4, 1.6, 7.6], look: [1.4, -0.4, 0], fov: 44 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

const Joint: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "bolts";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  let keys: CamKey[], hot = 0, shear = 0, load = 0, flash = 0;
  if (mode === "bolts") {
    load = cue(t, Math.min(e("held"), 10), 14);
    hot = 0.12 * cue(t, e("bolted"), 10);
    keys = [k(MED, 0), k(MED, e("joint") - 3), k(CLOSE, e("joint") + 12), k(CLOSE, end + 10)];
  } else {
    load = 1;
    hot = 0.2 + 0.8 * cue(t, Math.min(e("blamed"), 20), Math.max(10, e("connections") - Math.min(e("blamed"), 20)), (x) => x);
    shear = cue(t, e("connections"), Math.max(20, e("collapse") - e("connections") + 16), (x) => x);
    flash = t >= e("connections") ? Math.max(0, 1 - (t - e("connections")) / 8) : 0;
    keys = [k(CLOSE, 0), k(CLOSE, e("connections") - 3), k(MED, e("connections") + 10), k(MED, e("collapse") - 3), k(WIDE, e("collapse") + 14), k(WIDE, end + 10)];
  }
  const dark = mode === "give" ? 0.35 * cue(t, e("connections") - 18, 10) * (1 - cue(t, e("connections"), 4)) : 0;
  return (
    <DisasterStage look="blueprint" floor={false} dof={0.5} shadowBox={6} light={1}
      backdrop={{ top: "#0f2a5c", bottom: "#1d55b8" }} fog={{ color: "#12306a", near: 8, far: 30 }} vignette={0.45} bloom={0.6}
      overlay={
        <Over t={t} flash={flash} dark={dark} tag="principle">
          {mode === "bolts" && <Chip t={t} at={e("Steel")} text="STEEL BEAM → COLUMN" top={300} size={46} color={ICE} border={ICE} />}
          {mode === "bolts" && <Chip t={t} at={e("bolted")} text="BOLTED CONNECTION" top={395} size={50} color={AMBER} border={AMBER} />}
          {mode === "give" && <Chip t={t} at={Math.min(e("report"), 8)} text="LOAD FROM FLOORS ABOVE" top={300} size={46} color={AMBER} border={AMBER} />}
          {mode === "give" && t >= e("collapse") - 4 && <StampHtml t={t} at={e("collapse") - 4} text="OSHA: THE CONNECTIONS" x={90} y={420} size={70} color={RED} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.015} />
      <Focus at={[0.7, 0, 0]} range={5} />
      <directionalLight position={[4, 6, 6]} intensity={1.5} color="#eef4ff" castShadow />
      <ambientLight intensity={0.5} color="#9fb6e0" />
      <pointLight position={[1.5, 0.5, 2]} intensity={hot > 0.5 ? 3 * hot : 0.5} distance={5} color={hot > 0.5 ? "#ff6a3a" : "#ffffff"} />
      <group rotation-y={0.004 * t - 0.1}>
      {/* the deck slab sitting on the beam, and a second beam beyond for depth */}
      <group position={[0, -2.2 * shear, 0]}>
        <mesh position={[2.3, 0.75 + 0.02, 0]} castShadow receiveShadow rotation-z={-0.5 * shear}><boxGeometry args={[3.4, 0.12, 2.2]} /><meshStandardMaterial color="#b9b4aa" roughness={0.9} /></mesh>
      </group>
      </group>
      <group rotation-y={0.004 * t - 0.1}>
      <BoltedJoint bolts={4} hot={hot} shear={shear} load={load} frame={t} hit={mode === "bolts" ? e("bolted") : e("blamed")} />
      </group>
    </DisasterStage>
  );
};
export default Joint;
