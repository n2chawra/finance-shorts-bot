// Sky (3D, portrait, morning sun over cloud): British Airways' BAC One-Eleven (two rear engines, T-tail) climbing out
// over southern England. Modes (params.mode):
//   hook  ahead and left of the nose, the captain's windscreen frame already amber, the nose big in frame; push to the
//         cockpit on "captain"; the pane bursts off on "sucked" and the captain is pulled out of the hole and folded back
//         over the roof by "out" (PilotOut), papers streaming past; the camera lands close on him and holds;
//   loop  the jet whole again, the windscreen frame lighting amber on "Bolts", pulling back to the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Easing } from "remotion";
import { Camera3D, CloudDeck, cue, DisasterStage, Focus, glow, Jet, jetCockpitPane, PaneBlowout, PilotOut, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, moments, Over, Readout } from "./ui";

type Params = { mode?: string };
export const JET = { length: 6, sweep: 20, engines: "rear" as const, tail: "T" as const, girth: 0.09, windows: 24 };
const PANE = jetCockpitPane(JET, -1);
const LIVERY = { body: "#eceef1", belly: "#1d2a4f", tail: "#1d2a4f", stripe: "#c8102e", engine: "#d9dde2" };

const [px, py, pz] = PANE.pos;
const [nx, ny, nz] = PANE.n;
// framings relative to the captain's pane (the jet holds still; the clouds and ground stream past to show the climb)
export const WIDE = { pos: [px + 1.25, py + 0.55, pz - 1.25] as V3, look: [px - 0.55, py - 0.12, pz * 0.5] as V3, fov: 46 };
const MED = { pos: [px + 0.6, py + 0.38, pz - 0.62] as V3, look: [px - 0.12, py - 0.02, pz] as V3, fov: 40 };
const CLOSE = { pos: [px + 0.26 + nx * 0.1, py + 0.2 + ny * 0.1, pz - 0.3 + nz * 0.1] as V3, look: [px - 0.06, py + 0.04, pz] as V3, fov: 38 };
const k = (a: { pos: V3; look: V3; fov: number }, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

const Sky: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  let keys: CamKey[];
  let hot = 0, blow = 0, pilot = 0;
  if (mode === "hook") {
    const br = e("British"), c = e("captain"), pu = e("sucked"), h = e("halfway"), w = e("out");
    hot = 1; // already amber on the first frame: the pane a second before it goes (lesson 7)
    blow = cue(t, pu, 26, (x) => x);
    pilot = cue(t, pu + 3, Math.max(14, w + 4 - pu), (x) => x);
    // wide → medium from "British" onto "captain"; medium → close from "sucked", landing on "halfway"; hold
    // the push starts on the first frame and lands on "captain"; the second, onto him, runs from "sucked" to just
    // after "halfway"; both gentle (sine) so the frame never jumps
    const soft = Easing.inOut(Easing.sin);
    void c;
    keys = [k(MED, 0), k(MED, pu - 6), { ...k(CLOSE, Math.max(pu + 30, h + 14)), ease: soft }, k(CLOSE, end + 10)];
  } else {
    const b = e("Bolts"), h = e("hair"), y = e("eye");
    hot = 0.4 * cue(t, b, 8) + 0.5 * cue(t, h, 8);
    // medium → close on "Bolts" (eased over ~20 frames), hold, then ease back out to the hook's first framing by the end
    keys = [k(MED, 0), k(MED, Math.max(1, b - 8)), k(CLOSE, b + 14), k(CLOSE, y - 6), k(WIDE, Math.max(y + 8, end - 2)), k(WIDE, end + 10)];
  }
  const climb = t * 0.004; // the ground and the cloud deck fall away under the jet
  const altK = mode === "hook" ? 0.8 + 0.2 * cue(t, 0, Math.max(20, e("sucked")), (x) => x) : 1;
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.5} shadowBox={8} light={1.0}
      backdrop={{ top: "#3a6ea8", bottom: "#c9def0" }} fog={{ color: "#c2d8ec", near: 14, far: 60 }} vignette={0.4} bloom={0.6}
      overlay={
        <Over t={t}>
          <Chip t={t} at={-60} text="JUNE 1990 · OVER OXFORDSHIRE" top={300} size={44} />
          {mode === "hook" && <Chip t={t} at={e("British")} text="BRITISH AIRWAYS" top={385} size={54} color={AMBER} border={AMBER} />}
          {mode === "hook" && <Readout x={70} y={485} label="CLIMBING · FT" k={1} value={countText(figOf(p, "alt"), altK)} color={AMBER} t={t} hit={e("sucked")} />}
          {mode === "loop" && <Chip t={t} at={e("Bolts")} text="CAPTAIN'S WINDSCREEN" top={385} size={50} color={AMBER} border={AMBER} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.012} />
      <Focus at={PANE.pos} range={6} />
      <directionalLight position={[6, 10, -6]} intensity={1.2} color="#fff3e0" castShadow />
      <ambientLight intensity={0.65} color="#c4d6ea" />
      <group position={[0, Math.sin(t / 40) * 0.006, 0]}>
        <Jet {...JET} livery={LIVERY} />
        <PaneBlowout pane={PANE} hot={hot} blow={blow} frame={t} ring={mode === "hook"} />
        <PilotOut pos={PANE.pos} n={PANE.n} back={[-1, 0.35, 0]} size={0.13} out={pilot} frame={t} />
      </group>
      <group position={[(-t * 0.07) % 40, -climb, 0]}>
        <CloudDeck frame={t} y={-1.5} size={120} cover={0.75} puffs={90} wind={[-0.6, 0.02]} seed="ba5390" color="#f7fbff" shade="#a9bfd6" />
      </group>
      <mesh position={[0, -7 - climb, 0]} rotation-x={-Math.PI / 2} material={glow("#4f7a3a", 0.18)}><planeGeometry args={[300, 300]} /></mesh>
    </DisasterStage>
  );
};
export default Sky;
