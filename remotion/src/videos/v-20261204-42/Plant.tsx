// Plant (3D, portrait, the refinery at night in the cross-section look): Imperial Sugar's packaging building cut open,
// the silos and the steel belt conveyor beneath them. Modes (params.mode): hook (outside at night, push in to the
// dusty floors, a glow deep in the conveyor), dust (inside: workers at the packing lines, the dust on the beams grows
// thick, close on one beam, out across every floor), conveyor (under the silos: the steel covers slide on, x-ray inside
// to the dust swirling over the belt, the cloud catching amber), chain (the covers burst, the dust jumps off the beams,
// the fire runs floor after floor through the clouds it shakes loose; the workers hurry away and are gone before it
// arrives), payoff (the burnt-out building, fire engines, rescuers with lamps, the toll on the gate board), loop (the
// hook's first framing, the building whole). Figures only from params.fig.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, Crowd3D, cue, DisasterStage, Focus, Rescuers, type CamKey } from "../../three/index";
import { HonestyTag } from "../../disaster/index";
import { FireEngine, Plant as World } from "./sugar";
import { AMBER, Chip, figOf, ICE, INK, kitClock, moments, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
const HOOK_A = { pos: [-12.5, 4.4, 13.5] as [number, number, number], look: [-5.6, 3.0, 0] as [number, number, number] };

const Plant: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const K = kitClock(p, useCurrentFrame());
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);

  let dust = 1, covers = 1, xray = 0, glowK = 0, burst = 0, chain = 0, burnt = 0, shed = 0, boom = 0, jolt = 0;
  let keys: CamKey[] = [];
  let crowd = false, scatter: number | undefined, gone: number | undefined;
  if (mode === "hook" || mode === "loop") {
    glowK = mode === "hook" ? 0.35 * cue(t, e("blow"), 10) : 0;
    xray = mode === "hook" ? 0.6 * cue(t, e("blow"), 10) : 0;
    keys = mode === "hook" ? [
      { f: 0, pos: HOOK_A.pos, look: HOOK_A.look, fov: 48 },
      { f: Math.max(1, e("sugar") - 2), pos: [-12.2, 4.35, 13.1], look: [-5.5, 3.0, 0], fov: 48 },
      { f: e("sugar") + 18, pos: [-3.6, 3.0, 6.6], look: [-2.2, 2.2, 0], fov: 46 },
      { f: end + 10, pos: [-3.4, 2.9, 6.3], look: [-2.1, 2.2, 0], fov: 46 },
    ] : [
      { f: 0, pos: [-3.6, 3.0, 6.6], look: [-2.2, 2.2, 0], fov: 46 },
      { f: Math.max(1, e("sugar") - 2), pos: [-3.8, 3.1, 6.9], look: [-2.3, 2.2, 0], fov: 46 },
      { f: e("sugar") + 18, pos: HOOK_A.pos, look: HOOK_A.look, fov: 48 },
      { f: end + 10, pos: HOOK_A.pos, look: HOOK_A.look, fov: 48 },
    ];
  } else if (mode === "dust") {
    dust = 0.35 + 0.65 * cue(t, e("thick"), 16);
    crowd = true;
    keys = [
      { f: 0, pos: [1.4, 1.2, 5.2], look: [0, 1.2, -0.5], fov: 46 },
      { f: Math.max(1, e("dust") - 2), pos: [1.3, 1.25, 5.0], look: [0, 1.3, -0.5], fov: 46 },
      { f: e("dust") + 16, pos: [1.2, 2.4, 3.4], look: [0, 3.4, -0.5], fov: 46 },
      { f: Math.max(e("dust") + 17, e("beams") - 2), pos: [1.1, 2.5, 3.2], look: [0, 3.5, -0.5], fov: 46 },
      { f: e("beams") + 14, pos: [0.5, 3.5, 1.9], look: [-0.2, 3.85, 0], fov: 44 },
      { f: Math.max(e("beams") + 15, e("building") - 2), pos: [0.45, 3.5, 1.85], look: [-0.3, 3.85, 0], fov: 44 },
      { f: e("building") + 18, pos: [-1.5, 2.6, 9], look: [0, 2.0, 0], fov: 48 },
      { f: end + 10, pos: [-1.6, 2.6, 9.2], look: [0, 2.0, 0], fov: 48 },
    ];
  } else if (mode === "conveyor") {
    covers = cue(t, e("covered"), 22);
    xray = cue(t, e("conveyor"), 12);
    glowK = 0.15 * cue(t, e("started"), 8) + 0.6 * cue(t, e("conveyor"), 16) + 0.3 * cue(t, e("silos"), 10);
    keys = [
      { f: 0, pos: [-5.5, 3.4, 7], look: [-9.2, 2.6, -0.4], fov: 48 },
      { f: Math.max(1, e("covered") - 2), pos: [-5.7, 3.2, 6.6], look: [-9.2, 2.2, -0.4], fov: 48 },
      { f: e("covered") + 16, pos: [-7.0, 1.3, 3.2], look: [-8.6, 0.4, -0.4], fov: 46 },
      { f: Math.max(e("covered") + 17, e("conveyor") - 2), pos: [-7.1, 1.25, 3.1], look: [-8.7, 0.4, -0.4], fov: 46 },
      { f: e("conveyor") + 14, pos: [-7.7, 0.85, 1.7], look: [-8.6, 0.35, -0.4], fov: 44 },
      { f: end + 10, pos: [-7.75, 0.85, 1.65], look: [-8.7, 0.35, -0.4], fov: 44 },
    ];
  } else if (mode === "chain") {
    covers = 1; xray = 0.3;
    burst = cue(t, e("blast"), 12);
    glowK = 1 - 0.7 * cue(t, e("shook"), 20);
    shed = Math.max(0, Math.min(1, (t - e("shook") + 4) / Math.max(10, e("cloud") - e("shook"))));
    boom = Math.max(0, Math.min(1, (t - e("blast")) / 22));
    jolt = Math.max(0, 1 - Math.abs(t - e("blast") - 4) / 10);
    const run = Math.max(0, Math.min(1, (t - e("fed") + 4) / Math.max(20, e("floor") + 24 - e("fed"))));
    chain = 0.16 + 0.84 * run;
    if (t < e("fed") - 4) chain = 0;
    crowd = true; scatter = K(e("blast")); gone = K(e("shook") + 8);
    keys = [
      { f: 0, pos: [-2.2, 2.0, 5.4], look: [-4.6, 1.2, 0], fov: 48 },
      { f: Math.max(1, e("shook") - 2), pos: [-2.3, 2.0, 5.3], look: [-4.6, 1.3, 0], fov: 48 },
      { f: e("shook") + 12, pos: [-2.6, 2.0, 3.4], look: [-4.0, 1.8, 0], fov: 44 },
      { f: Math.max(e("shook") + 13, e("bigger") - 2), pos: [-2.4, 2.05, 3.6], look: [-3.6, 1.8, 0], fov: 44 },
      { f: e("bigger") + 18, pos: [0.5, 3.0, 11], look: [0, 2.0, 0], fov: 48 },
      { f: end + 10, pos: [0.7, 3.0, 11.3], look: [0.3, 2.0, 0], fov: 48 },
    ];
  } else {
    burnt = 1; dust = 0; covers = 0;
    keys = [
      { f: 0, pos: [-3, 2.2, 13], look: [0, 1.6, 0], fov: 48 },
      { f: Math.max(1, e("died") - 2), pos: [-2.8, 2.15, 12.6], look: [0, 1.6, 0], fov: 48 },
      { f: e("died") + 16, pos: [-1.2, 1.6, 9.0], look: [0, 1.4, 2], fov: 46 },
      { f: end + 10, pos: [-1.1, 1.6, 8.8], look: [0, 1.4, 2], fov: 46 },
    ];
  }
  const night = { top: "#070b12", bottom: "#1b2533" };
  return (
    <DisasterStage look="crossSection" floor={false} dof={0.6} shadowBox={30} light={0.5}
      backdrop={night} fog={{ color: "#0f1620", near: 14, far: 70 }} vignette={0.5} bloom={0.8}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="PORT WENTWORTH, GEORGIA" top={300} size={46} />}
          {mode === "hook" && <Chip t={t} at={e("Imperial")} text="IMPERIAL SUGAR" top={390} size={56} color={AMBER} border={AMBER} hit={e("refinery")} />}
          {mode === "hook" && <Chip t={t} at={e("sugar")} text="SUGAR DUST" top={490} size={46} color={INK} border={INK} hit={e("blow")} />}
          {mode === "loop" && <Chip t={t} at={e("sugar")} text="FUEL: ITS OWN SUGAR" top={390} size={50} color={AMBER} border={AMBER} hit={e("made")} />}
          {mode === "dust" && <Chip t={t} at={e("dust")} text="SUGAR DUST" top={300} size={50} color={INK} border={INK} hit={e("thick")} />}
          {mode === "dust" && <Chip t={t} at={e("beams")} text="ON EVERY BEAM" top={390} size={48} color={AMBER} border={AMBER} hit={e("floors")} />}
          {mode === "dust" && <Chip t={t} at={e("floors")} text="EVERY FLOOR" top={480} size={48} color={AMBER} border={AMBER} />}
          {mode === "conveyor" && <Chip t={t} at={e("night")} text="UNDER THE SUGAR SILOS" top={300} size={46} />}
          {mode === "conveyor" && <Chip t={t} at={e("steel")} text="COVERED CONVEYOR" top={390} size={50} color={AMBER} border={AMBER} hit={e("conveyor")} />}
          {mode === "conveyor" && <Chip t={t} at={e("conveyor")} text="DUST CLOUD INSIDE" top={480} size={46} color={RED} border={RED} hit={e("silos")} />}
          {mode === "chain" && <Chip t={t} at={e("shook")} text="DUST SHAKEN LOOSE" top={300} size={48} color={AMBER} border={AMBER} hit={e("beam")} />}
          {mode === "chain" && <Chip t={t} at={e("fed")} text="EACH CLOUD FEEDS THE NEXT" top={390} size={44} color={RED} border={RED} hit={e("bigger")} />}
          {mode === "chain" && t >= e("floor") && <StampHtml t={t} at={e("floor")} text="FLOOR AFTER FLOOR" x={90} y={500} size={64} />}
          {mode === "payoff" && <Chip t={t} at={e("people")} text="THE PLANT GATE" top={300} size={46} color={ICE} border={ICE} />}
          {mode === "payoff" && <Readout x={70} y={400} label="DIED" k={cue(t, e("people") - 6, 6)} value={countText(fig("died"), 1)} t={t} hit={e("died")} size={90} />}
          {mode === "payoff" && <Readout x={70} y={640} label="INJURED" k={cue(t, e("died") + 4, 6)} value={countText(fig("hurt"), 1)} color={AMBER} t={t} hit={e("injured")} size={90} />}
        </AbsoluteFill>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={mode === "conveyor" ? [-8.6, 0.4, -0.4] : mode === "dust" ? [0, 2.4, 0] : [-2, 2, 0]} range={mode === "conveyor" ? 5 : 12} />
      <directionalLight position={[-12, 18, 14]} intensity={0.35} color="#9fb4d8" castShadow />
      <ambientLight intensity={0.25} color="#5a6f8f" />
      <group position={[0.06 * jolt * Math.sin(t * 2.7), 0.04 * jolt * Math.sin(t * 3.3), 0]}><World frame={t} dust={dust} covers={covers} xray={xray} glowK={glowK} burst={burst} chain={chain} burnt={burnt} shed={shed} boom={boom} /></group>
      {crowd && [0, 1].map((fl) => (
        <Crowd3D key={fl} position={[0, fl * 1 + 0.03, 0.4]} count={9} area={[8.5, 1.6]} height={0.34} seed={`w${fl}`} scatterAt={scatter} from={[-5, 0, 0]} scatterDist={1.5} goneAt={gone} />
      ))}
      {mode === "payoff" && [[-2, 4.2, 0.1], [1.5, 4.6, -0.2], [4.5, 4.0, 0.3]].map(([x, z, r], i) => <FireEngine key={i} position={[x!, 0, z!]} rot={r} frame={t} phase={i * 5} />)}
      {mode === "payoff" && <Rescuers position={[0, 0, 2.6]} spots={[[-1.6, 0, 0.2], [-0.6, 0, -0.3], [0.5, 0, 0.3], [1.6, 0, -0.1]]} height={0.42} enterAt={K(e("people") - 6)} enterFrom={-4} lamps />}
    </DisasterStage>
  );
};
export default Plant;
