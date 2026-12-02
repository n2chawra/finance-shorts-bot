// Dam (3D): Edenville Dam in the May 2020 storm. Modes (params.mode):
//   hook    the long grassy embankment, the lake brimming just under its crest in the rain; NOT OVER THE TOP;
//           push in on one stretch of downstream slope as it starts to ripple like mud, LIQUID;
//   lake    rise over the crest to the lake and its staff gauge; the ABOVE NORMAL plate counts the feet;
//   record  close on the gauge: the dashed OLD RECORD line far below the water, the OLD RECORD plate;
//   flow    the rippling stretch sags and pours down the slope and across the field like mud;
//   breach  silence, the crest drops and the lake bursts through; wide;
//   payoff  the SECONDS plate over the gap, then high down the valley as the flood reaches Sanford Dam;
//   loop    the question tags over the whole dam, ending on the hook's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Focus, Label3D, type CamKey, type V3 } from "../../three/index";
import { AMBER, BLUE, BREACH_Z, Chip, DamStage, DH, EarthDam, figOf, Gauge, Grass, INK, Lake, Land, moments, MudFlow, MudPatch, orbit, Readout, RED, Torrent } from "./world";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const FACE: Pose = { pos: [13.5, 4.6, -1.5], look: [1.8, 1.5, 3.2], fov: 50 };
const SLOPE: Pose = { pos: [8, 2.8, 1.6], look: [2.4, 1.3, 4.2], fov: 48 };
const CREST_UP: Pose = { pos: [3.6, 5.0, -4.5], look: [-4, 2.4, -1.2], fov: 50 };
const GAUGE: Pose = { pos: [2.8, 4.0, -5.6], look: [-1.05, 2.3, -1.6], fov: 48 };
const WIDE: Pose = { pos: [18, 7.5, -6], look: [1, 1.2, 3], fov: 50 };
const VALLEY: Pose = { pos: [6, 15, -14], look: [26, 0, 3], fov: 50 };
const SANFORD: Pose = { pos: [36.5, 4.2, -5.5], look: [44, 0.7, 2.1], fov: 50 };

const Dam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const w = (n: string) => m.at(n, ev[n] ?? 1e9);
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  const fig = (n: string) => figOf(p, n);
  const cnt = (name: string, from: number, by: number) => countText(fig(name), cue(t, from, Math.max(4, by - from)));

  // the state of the dam and the lake (the lake brims near the crest until the breach)
  let breach = 0, level = 0.96, mud = 0, flow = 0, torrent = 0, flood = 0, grassSkip = 0;
  if (mode === "hook") mud = 0.15 + 0.85 * cue(t, e("turned"), 20);
  if (mode === "lake" || mode === "record") mud = 0.3;
  if (mode === "flow") {
    mud = 1; grassSkip = 1.6 * cue(t, e("holding"), 12);
    breach = 0.22 * cue(t, e("slope"), Math.max(10, e("flowed") - e("slope")));
    flow = cue(t, e("slope"), 40);
  }
  if (mode === "breach") { grassSkip = 1.8; flow = 1; breach = 0.22 + 0.5 * cue(t, e("give"), 18); torrent = cue(t, e("give"), 16); flood = 0.3; level = 0.96 - 0.06 * cue(t, e("give"), 30); }
  if (mode === "payoff") { grassSkip = 2.2; flow = 1; breach = 0.85; torrent = 1; flood = cue(t, e("flood"), 40); level = 0.8 - 0.2 * cue(t, 0, end); }
  if (mode === "loop") mud = 0.15 + 0.4 * cue(t, e("never"), 20);

  const keys: CamKey[] =
    mode === "hook" ? [k(FACE, 0), k(FACE, e("turned") - 4), k(SLOPE, e("turned") + 16), k(SLOPE, end + 10)] :
    mode === "lake" ? [k(SLOPE, 0), k(CREST_UP, e("lake") + 6), k(CREST_UP, e("above") - 4), k(GAUGE, e("above") + 14), k(GAUGE, end + 10)] :
    mode === "record" ? [k(GAUGE, 0), k(GAUGE, e("only") - 4), k(CREST_UP, e("only") + 16), k(CREST_UP, end + 10)] :
    mode === "flow" ? [k(SLOPE, 0), k(SLOPE, e("flowed") - 4), k(FACE, e("flowed") + 16), k(FACE, end + 10)] :
    mode === "breach" ? [k(SLOPE, 0), k(FACE, e("wide") - 6), k(WIDE, e("wide") + 14), k(WIDE, end + 10)] :
    mode === "payoff" ? [k(WIDE, 0), k(WIDE, e("flood") - 4), k(VALLEY, e("flood") + 12), k(SANFORD, e("Sanford") + 10), k(SANFORD, end + 10)] :
    [k(WIDE, 0), k(FACE, e("never")), k(FACE, end)];

  const shake = mode === "breach" && t > e("give") && t < e("give") + 12 ? 0.06 * Math.sin(t * 3) : 0;
  const gaugeY = (x: number) => DH * (0.62 + 0.3 * x); // the gauge's scale: normal at 0, the water at 1
  const now = Number(fig("now")) || 1, old = Number(fig("old")) || 0;

  return (
    <DamStage t={t} rain={mode === "payoff" ? 0.5 : 1}
      overlay={
        <>
          {mode === "hook" && <Chip t={t} at={-60} text="MAY 2020 · MICHIGAN" top={300} size={48} color="#ffd84a" border="rgba(255,216,74,0.6)" />}
          {mode === "hook" && <Chip t={t} at={-60} text="EDENVILLE DAM" top={390} size={56} />}
                    {mode === "hook" && <Chip t={t} at={e("liquid")} text="LIQUID" top={500} left={560} size={60} color={RED} border={RED} />}
          {(mode === "lake" || mode === "record") && <Readout x={60} y={330} label="ABOVE NORMAL · FEET" value={mode === "lake" ? cnt("now", w("lake"), w("feet") - 2) : fig("now")} k={mode === "lake" ? cue(t, e("lake"), 8) : 1} color={RED} />}
          {mode === "record" && <Readout x={60} y={590} label="OLD RECORD · FEET" value={cnt("old", w("old"), m.end - 8)} k={cue(t, e("old"), 8)} color={AMBER} />}
          {mode === "flow" && <Chip t={t} at={e("flowed")} text="FLOWING LIKE MUD" top={330} size={52} color={RED} border={RED} />}
          {mode === "payoff" && <Readout x={60} y={330} label="SLOPE GONE · UNDER" value={`${cnt("secs", w("slope"), w("seconds") - 2)} SEC`} k={cue(t, 0, 6) * (1 - cue(t, w("flood") - 4, 8))} color={RED} />}
          {mode === "loop" && <Chip t={t} at={e("loose")} text="THE LOOSE SAND?" top={330} size={58} border={AMBER} />}
          {mode === "loop" && <Chip t={t} at={e("lake")} text="OR THE RECORD LAKE?" top={440} size={58} border={BLUE} />}
        </>
      }>
      <Camera3D keys={orbit(keys, 0.0022, mode === "lake" || mode === "payoff" ? -1 : 1)} frame={t} drift={0.04} />
      <Focus at={mode === "lake" || mode === "record" ? [-1, 2.4, -1.6] : [2.4, 1.3, BREACH_Z]} range={14} />
      <Land flood={flood} sanford={mode === "payoff" ? cue(t, e("downstream") - 6, 20) : 0} t={t} />
      <group position={[0, shake, 0]}>
        <EarthDam breach={breach} />
        {breach < 0.5 ? <Grass skip={grassSkip} /> : null}
      </group>
      <Lake level={level} t={t} />
      <Gauge normal={gaugeY(0)} record={gaugeY(old / now)} recordK={mode === "record" ? cue(t, e("old"), 10) : mode === "lake" ? 0 : 0} />
      {(mode === "lake" || mode === "record") ? <Label3D at={[-1.0, gaugeY(0), -1.6]} offset={[0.9, -0.5, -0.6]} text="NORMAL" start={0} color={BLUE} px={52} /> : null}
      <MudPatch k={mud} t={t} />
      <MudFlow k={flow} t={t} />
      <Torrent k={torrent} t={t} />
      {mode === "payoff" && t >= e("Sanford") ? <Label3D at={[44, 1.4, BREACH_Z * 0.5]} offset={[-1.5, 2.2, -2.5]} text="SANFORD DAM" start={0} color={INK} px={54} /> : null}
    </DamStage>
  );
};

export default Dam;
