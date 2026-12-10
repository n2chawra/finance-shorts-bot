// Tower (3D): the unfinished Hard Rock Hotel on Canal Street, New Orleans, October 2019: a steel-framed tower with
// concrete decks, the lower floors clad, a tower crane beside it. Modes (params.mode):
//   hook     wide on the tower (under 1.5 s), medium on its upper floors, the failing floor's beams already amber;
//   fall     medium on the upper floors from the first word: they sag and drop onto the floors below;
//   collapse floor after floor comes down to the street, the crew on a deck hurry off, dust rolls over Canal Street;
//   payoff   the wreck at night: rescuers with lamps, emergency lights, the toll plates;
//   loop     the tower standing again by day, pulling back to the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, Crowd3D, cue, DisasterStage, Focus, glow, Rescuers, SteelTower, towerFloorY, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, moments, Over, Readout, RED } from "./ui";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [6.5, 3.6, 14], look: [0, 4, 0], fov: 46 };
const MED: Pose = { pos: [3.6, 6.6, 7.4], look: [0, 6.0, 0], fov: 46 };
const CLOSE: Pose = { pos: [2.2, 6.9, 5.0], look: [0, 6.4, 0.6], fov: 46 };
const STREET: Pose = { pos: [1.6, 0.8, 6.4], look: [0, 0.7, 3.4], fov: 46 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
const FAIL = 15;

const Tower: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);

  let keys: CamKey[];
  let collapse = 0, hot = 0.45, night = 0, flash = 0;
  if (mode === "hook") {
    hot = 0.55 + 0.3 * cue(t, e("fell"), 12);
    collapse = 0.06 * cue(t, e("fell"), 14);
    const mh = Math.min(e("Hotel"), 40);
    keys = [k(WIDE, 0), k(WIDE, mh - 3), k(MED, mh + 14), k(MED, end + 10)];
  } else if (mode === "fall") {
    hot = 0.8;
    collapse = 0.08 + 0.3 * cue(t, Math.min(e("upper"), 8), Math.max(20, e("below") - Math.min(e("upper"), 8)), (x) => x);
    keys = [k(MED, 0), k(MED, e("sagged") - 3), k(CLOSE, e("sagged") + 12), k(CLOSE, e("below") - 3), k(MED, e("below") + 14), k(MED, end + 10)];
  } else if (mode === "collapse") {
    hot = 1;
    collapse = 0.38 + 0.62 * cue(t, e("Floor"), Math.max(30, e("Street") - e("Floor") + 10), (x) => x);
    flash = t >= e("Floor") ? Math.max(0, 1 - (t - e("Floor")) / 8) : 0;
    keys = [k(WIDE, 0), k(WIDE, Math.min(e("came"), 40) - 3), k(MED, Math.min(e("came"), 40) + 12), k(MED, e("Street") - 3), k(WIDE, e("Street") + 16), k(WIDE, end + 10)];
  } else if (mode === "payoff") {
    collapse = 1; hot = 0; night = 1;
    keys = [k(STREET, 0), k(STREET, e("OSHA") - 3), k(MED, e("OSHA") + 14), k(MED, end + 10)];
  } else {
    hot = 0.45;
    keys = [k(MED, 0), k(MED, e("approved") - 3), k(WIDE, end), k(WIDE, end + 10)];
  }
  const crewY = towerFloorY(11);
  const blink = Math.floor(t / 8) % 2;
  return (
    <DisasterStage look="blueprint" floor={false} dof={0.4} shadowBox={16} light={night ? 0.35 : 1}
      backdrop={night ? { top: "#0b1424", bottom: "#24324a" } : { top: "#6f8fae", bottom: "#d7dde2" }} fog={{ color: night ? "#1a2536" : "#c9d2da", near: 18, far: 60 }} vignette={0.4} bloom={0.5}
      overlay={
        <Over t={t} flash={flash}>
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="OCT 2019 · NEW ORLEANS" top={300} size={46} />}
          {mode === "hook" && <Chip t={t} at={-60} text="HARD ROCK HOTEL" top={392} size={58} color={AMBER} border={AMBER} />}
          {mode === "hook" && <Chip t={t} at={e("opened") - 6} text="UNDER CONSTRUCTION" top={492} size={44} color={RED} border={RED} />}
          {mode === "payoff" && <Readout x={70} y={300} label="WORKERS KILLED" k={cue(t, 0, 6)} value={countText(fig("killed"), 1)} color={RED} size={84} t={t} hit={e("killed")} />}
          {mode === "payoff" && <Readout x={70} y={500} label="SERIOUSLY HURT" k={cue(t, e("killed"), 8)} value={countText(fig("hurt"), cue(t, e("killed") + 4, Math.max(8, m.at("and", e("seriously") - 14) + 8 - e("killed") - 4), (x) => x))} color={AMBER} size={84} t={t} hit={e("seriously")} />}
          {mode === "payoff" && <Readout x={70} y={700} label="COMPANIES CITED" k={cue(t, e("seriously") + 12, 8)} value={countText(fig("cited"), cue(t, e("seriously") + 16, Math.max(8, m.at("cited", e("companies") - 12) + 4 - e("seriously") - 16), (x) => x))} color={AMBER} size={84} t={t} hit={e("companies")} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={mode === "payoff" ? [0, 1.5, 1.5] : [0, 5.5, 0]} range={14} />
      <directionalLight position={[-6, 14, 9]} intensity={night ? 0.25 : 1.2} color={night ? "#9fb4d6" : "#fff4e0"} castShadow />
      <ambientLight intensity={night ? 0.25 : 0.65} color="#c3ccd6" />
      <group rotation-y={(mode === "payoff" ? 0.0015 : 0.0035) * t - 0.08}>
      {/* Canal Street: the road, the sidewalk, a few cars and the low buildings across it */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 4]} receiveShadow><planeGeometry args={[60, 8]} /><meshStandardMaterial color="#3d4044" roughness={0.9} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[60, 4]} /><meshStandardMaterial color="#9b9a94" roughness={0.9} /></mesh>
      {[-5.5, -2.5, 3.2, 6].map((x, i) => (
        <mesh key={i} position={[x, 0.2, 3.2 + (i % 2) * 1.4]} castShadow><boxGeometry args={[0.9, 0.35, 0.42]} /><meshStandardMaterial color={["#a83228", "#2d4f7c", "#d8d8d2", "#3c3f44"][i]} roughness={0.4} metalness={0.5} /></mesh>
      ))}
      {[-9, -6.5, 6.8, 9.4].map((x, i) => (
        <mesh key={`b${i}`} position={[x, 1.2 + (i % 2) * 0.6, -0.5]} castShadow><boxGeometry args={[2.2, 2.4 + (i % 2) * 1.2, 2.2]} /><meshStandardMaterial color={["#b49a7a", "#8f8b84", "#c3b49c", "#7d8590"][i]} roughness={0.9} /></mesh>
      ))}
      <SteelTower floors={18} clad={9} failFloor={FAIL} collapse={collapse} hotFloor={FAIL} hot={hot} frame={t} />
      {(mode === "hook" || mode === "fall" || mode === "collapse") && (
        <group position={[0, crewY, 0]}>
          <Crowd3D count={9} area={[3.4, 1.6]} height={0.18} seed="hr-crew" colours={["#e0a63a", "#f2c81e", "#d26a2a"]}
            scatterAt={mode === "collapse" ? e("crews") : undefined} from={[0, 0, -0.6]} scatterDist={1.4} goneAt={mode === "collapse" ? e("work") : undefined} />
        </group>
      )}
      {mode === "payoff" && (
        <group>
          <Rescuers position={[0, 0, 3.6]} spots={[[-1.2, 0, 0], [-0.3, 0, 0.3], [0.6, 0, -0.1], [1.4, 0, 0.4]]} height={0.32} enterAt={0} />
          {[-3, 3].map((x, i) => (
            <group key={i} position={[x, 0.3, 4.2]}>
              <mesh castShadow><boxGeometry args={[1.2, 0.5, 0.5]} /><meshStandardMaterial color="#d8d8d2" roughness={0.5} /></mesh>
              <mesh position={[-0.2, 0.32, 0]} material={glow(blink ? "#ff2a2a" : "#3a6bff", 1)}><boxGeometry args={[0.2, 0.08, 0.12]} /></mesh>
              <mesh position={[0.2, 0.32, 0]} material={glow(blink ? "#3a6bff" : "#ff2a2a", 1)}><boxGeometry args={[0.2, 0.08, 0.12]} /></mesh>
            </group>
          ))}
          <pointLight position={[-3, 1.2, 4]} intensity={6} distance={8} color={blink ? "#ff3a3a" : "#4a6bff"} />
          <pointLight position={[0, 4, 4]} intensity={4} distance={10} color="#ffe6b0" />
        </group>
      )}
      </group>
    </DisasterStage>
  );
};
export default Tower;
