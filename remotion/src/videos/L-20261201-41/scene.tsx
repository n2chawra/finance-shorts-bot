// The 3D beats (Bridge, Town, Joint, Lab all draw this): params pick the camera (`shot`), the world and its light
// (`phase`: dusk, day, opening, after, winter, cut, lab), the traffic (`cars`), the collapse (failAt with
// failFrom/failTo, or failed) and what happens on which word (stressAt, redAt, chainGlowAt, xrayAt, slipAt…).
// Figures come only from params.fig; the joint's and the bar's identifiers are the NTSB's names, drawn as labels.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Camera3D, cue, Debris, DisasterStage, Focus, glow, Label3D, Member, Ocean, Smoke, type CamKey, type V3 } from "../../three/index";
import { DisasterLookProvider, MissionClock } from "../../disaster/index";
import { ANTON, CauseTags, ChapterCard, Chip, figOf, ICE, kitClock, MONO, MonoCaption, moments, Overlay, RECIPE, Readout, RED, YEL } from "./ui";
import {
  Boat, C13N, Clouds, JointBackdrop, CZ, DECK, deckY, EyebarJoint, Hangar, Land, OHIO_TOP, OT, Person3D, SilverBridge, SplitEye, TrussBridge2, WT,
} from "./world";

type Shot = { a: V3; la: V3; b: V3; lb: V3; fov?: number; orbit?: boolean; c?: V3; lc?: V3 };
const J: V3 = [C13N[0], C13N[1], CZ];
const SHOTS: Record<string, Shot> = {
  hook: { a: [-33, 18, 13], la: J, b: [-35, 18.8, 10.5], lb: J, fov: 38, c: [10, 15, 82], lc: [-8, 12, 0] },
  orbit: { a: [60, 16, 70], la: [0, 12, 0], b: [10, 18, 86], lb: [0, 12, 0], fov: 44 },
  far: { a: [-20, 16, 118], la: [-5, 9, 0], b: [-8, 15, 112], lb: [-5, 8, 0], fov: 40 },
  faceclose: { a: [-25.05, 9.5, 0.95], la: [-26.2, 9.3, 0.0], b: [-25.15, 9.52, 1.0], lb: [-26.2, 9.35, 0.0], fov: 44 },
  jointup: { a: [-38.2, 18.4, 4.2], la: [-40.3, 19.8, 1.25], b: [-38.5, 18.6, 3.9], lb: J, fov: 40 },
  inspect: { a: [-23.9, 9.55, -0.2], la: [-30, 10.7, 0.2], b: [-24.2, 9.57, -0.15], lb: [-30.2, 10.9, 0.25], fov: 58 },
  shoulder: { a: [-22.8, 9.75, 0.2], la: [-31, 11, 0.1], b: [-23.1, 9.8, 0.15], lb: [-31.2, 11.2, 0.1], fov: 56 },
  tower: { a: [-25, 13, 14], la: [-37, 16, 0], b: [-27, 13.5, 12.5], lb: [-38.5, 17, 0], fov: 48 },
  wide: { a: [36, 7, 80], la: [0, 11, 0], b: [22, 7.5, 76], lb: [0, 11, 0], fov: 44 },
  chainclose: { a: [-14, 17, 9], la: [-26, 14.5, CZ], b: [-18, 16, 7], lb: [-30, 15.5, CZ], fov: 40 },
  under: { a: [5, 3, 10], la: [0, 14, 0], b: [-5, 3, 9], lb: [-3, 14, 0], fov: 60, c: [-12, 13, 7], lc: [-17.5, 13.9, CZ] },
  towertop: { a: [-27, 10, 11], la: [-35, 19, 0], b: [-29, 13, 10], lb: [-35, 21, 0], fov: 46 },
  deckside: { a: [20, 12, 16], la: [0, 9, 0], b: [-10, 12, 16], lb: [-25, 9, 0], fov: 44 },
  rocker: { a: [-30.5, 2.8, 6], la: [-35, 1.6, CZ], b: [-30.8, 3.4, 6.4], lb: [-35, 3, CZ], fov: 46, c: [-14, 9, 34], lc: [-35, 13, 0] },
  chaintrack: { a: [8, 14, 8], la: [0, 11.5, CZ], b: [-12, 14, 8], lb: [-20, 13.4, CZ], fov: 42, c: [-13, 13.6, 4], lc: [-15, 13.2, CZ] },
  hangers: { a: [14, 11, 9], la: [6, 11, 0], b: [4, 11, 9], lb: [-4, 11, 0], fov: 50, c: [20, 14, 42], lc: [0, 14, 0] },
  joint: { a: [-28, 21, 16], la: [-37, 20, CZ], b: [-31, 21, 14], lb: J, fov: 42, c: [-36.5, 20.4, 6.5], lc: J },
  ohio: { a: [-120, 8, 40], la: [-30, 12, 0], b: [-110, 8, 50], lb: [-25, 12, 0], fov: 40 },
  deckohio: { a: [-28, 10, 5], la: [-37, 12, 0], b: [-31, 10, 4.5], lb: [-40, 15, CZ], fov: 50, c: [-36, 17.5, 5], lc: J },
  aerial: { a: [-40, 60, 70], la: [0, 9, 0], b: [30, 58, 70], lb: [0, 9, 0], fov: 42 },
  deck: { a: [-6, DECK + 1.3, 0], la: [-40, DECK + 1.6, 0], b: [-9, DECK + 1.3, 0.1], lb: [-40, DECK + 1.7, 0], fov: 50, c: [-12, DECK + 0.9, 0.2], lc: [-16, DECK + 0.5, -0.55] },
  calm: { a: [-25, 10.5, 7], la: [-30, 12, 0], b: [-33, 17, 9], lb: J, fov: 44, c: [-37, 19.6, 6], lc: J },
  ohioside: { a: [-45, 15, 22], la: [-48, 14, 0], b: [-43, 14, 20], lb: [-48, 13, 0], fov: 46, c: [-40, 16, 34], lc: [-50, 11, 0] },
  tiptower: { a: [-22, 16, 26], la: [-35, 17, 0], b: [-21, 14, 28], lb: [-25, 10, 0], fov: 46 },
  river: { a: [10, 4, 60], la: [0, 4, 0], b: [0, 4, 56], lb: [-5, 3, 0], fov: 46 },
  wreck: { a: [10, 4, 30], la: [0, 1, 0], b: [-25, 4, 28], lb: [-50, 2, 0], fov: 46, c: [-40, 7, 24], lc: [-62, 3, 0] },
  search: { a: [30, 5, 40], la: [0, 1, 0], b: [20, 4, 36], lb: [0, 1, 0], fov: 46 },
  piers: { a: [0, 25, 70], la: [0, 2, 0], b: [0, 30, 60], lb: [0, 1, -80], fov: 44 },
  other: { a: [40, 10, 40], la: [0, 9, 0], b: [30, 16, 35], lb: [0, 9, 0], fov: 42 },
  otherjoint: { a: [6, 15, 9], la: [0, 14, 0], b: [4.5, 14.6, 7.5], lb: [0, 14, 0], fov: 40, c: [2.4, 14.2, 4.2], lc: [0, 13.7, 0] },
  twin: { a: [60, 15, 110], la: [0, 10, 0], b: [40, 16, 100], lb: [0, 9, 0], fov: 42 },
  loop: { a: [10, 15, 82], la: [-8, 12, 0], b: [0, 16, 74], lb: [-10, 13, 0], fov: 40, c: [-35, 18.8, 10.5], lc: J },
  town: { a: [64, 7.5, 34], la: [10, 10, -4], b: [62, 7.5, 38], lb: [0, 10, -4], fov: 46 },
  bank: { a: [78, 5.8, 18], la: [70, 5.6, 6], b: [79, 6, 20], lb: [68, 5.8, 4], fov: 44, c: [100, 9, 40], lc: [20, 11, 0] },
  // the joint up close
  jwide: { a: [5, 2, 11], la: [0, 0, 0], b: [3.5, 1.5, 10], lb: [0, -0.2, 0], fov: 40, c: [1.4, -0.6, 4.6], lc: [0, -0.7, 0] },
  jside: { a: [-7, 1.5, 6], la: [-3, 0, 0], b: [-3.5, 1, 6.5], lb: [-1, 0, 0], fov: 40, c: [1.2, 0.2, 4.4], lc: [0, 0, 0] },
  jlower: { a: [1.8, -1.3, 4.6], la: [0, -0.8, 0], b: [1.2, -1.1, 3.8], lb: [0, -0.8, 0], fov: 42, c: [0.6, -0.9, 2.6], lc: [0, -0.8, 0.2] },
  jorbit: { a: [4, 1, 8], la: [0, 0, 0], b: [-4, 1, -8], lb: [0, 0, 0], fov: 42, orbit: true },
  jback: { a: [-5, -3.5, -9], la: [0, -0.3, 0], b: [-2, -3, -10], lb: [0, -0.3, 0], fov: 40, c: [6, 0.5, -12], lc: [0, 0, 0] },
  jpull: { a: [1.2, -0.6, 3.2], la: [0, -0.6, 0], b: [1.6, -0.4, 3.8], lb: [0, -0.5, 0], fov: 42, c: [12, 5, 26], lc: [-4, 0, 0] },
  // the hangar
  lab: { a: [18, 8, 16], la: [0, 0, -3], b: [14, 6, 13], lb: [0, 0, -3], fov: 44 },
  labbar: { a: [6, 3, 5], la: [-2.8, 0, 1], b: [3, 2.2, 4], lb: [-2.8, 0, 1], fov: 42, c: [-1.4, 1.2, 2.2], lc: [-2.8, 0, 1] },
  face: { a: [3.2, 4.2, 5.2], la: [0.3, 0.6, 1.4], b: [2.6, 4.0, 4.6], lb: [0.3, 0.7, 1.5], fov: 40, c: [0.35, 3.4, 2.6], lc: [0.2, 0.95, 1.6] },
};

type Lab = { at: string; text?: string; sub?: string; anchor?: string; code?: string };
type Tag = { at: string; fig: string; label: string };
type Params = {
  shot?: string; phase?: string; cars?: string; caption?: string; captionAt?: string; chapter?: string; label?: Lab; labels?: Lab[]; tag?: Tag; tolls?: { at: string; a: string; b: string };
  stressAt?: string; redAt?: string; dimAt?: string; xrayAt?: string; beamAt?: string; chainGlowAt?: string; ghostCableAt?: string; lightsAt?: string; ringAt?: string;
  failAt?: string; failFrom?: number; failTo?: number; failed?: boolean; clockAt?: string; clockFrom?: number; clockStop?: boolean; dustAt?: string; quote?: string;
  cutAt?: string; cutShot?: string; note2At?: string; inspector?: boolean; crowd?: boolean; rescue?: boolean; bunting?: boolean; paintAt?: string; noteAt?: string; note?: string; reported?: boolean; principle?: boolean;
  yearAt?: string; countAt?: string; loadAt?: string; pullAt?: string; pathAt?: string[]; pinsAt?: string; rockAt?: string;
  otherBridge?: boolean; twin?: boolean; closeAt?: string; downAt?: string; measureAt?: string; causeTags?: { at: string; text: string; red?: boolean }[];
  // the joint
  dusk?: boolean; crackAt?: string; pulseAt?: string; cycleAt?: string; barTagAt?: string; coverAt?: string[]; hiddenRedAt?: string; pairAt?: string; slipAt?: string; twistAt?: string;
  openAt?: string; tearAt?: string; replay?: boolean; inspTagAt?: string; crossTag?: { at: string; text: string }; silent?: boolean;
  // the hangar
  investigators?: boolean; craneAt?: string; lampsAt?: string; magAt?: string; brightAt?: string;
};

type Sky = { top: string; bottom: string; sun: V3; sunC: string; sunI: number; amb: number; ambC: string; fog: string; lights: number; day: number; water: string };
const SKIES: Record<string, Sky> = {
  dusk: { top: "#1d2a4a", bottom: "#d9825a", sun: [-200, 12, -60], sunC: "#ffad73", sunI: 0.95, amb: 0.42, ambC: "#9aa6c8", fog: "#6d6a7a", lights: 1, day: 0.35, water: "#26324a" },
  day: { top: "#7aa6d6", bottom: "#dfe7ee", sun: [120, 160, 90], sunC: "#fff4e0", sunI: 1.5, amb: 0.55, ambC: "#d7e3ee", fog: "#c9d6e2", lights: 0, day: 1, water: "#3f5f73" },
  opening: { top: "#5f97d4", bottom: "#f1e7d0", sun: [110, 140, 120], sunC: "#ffefd2", sunI: 1.6, amb: 0.55, ambC: "#e6e2da", fog: "#d8dfe4", lights: 0, day: 1, water: "#4a6a78" },
  after: { top: "#0b1020", bottom: "#2a2f45", sun: [-60, 80, 40], sunC: "#9fb0d0", sunI: 0.3, amb: 0.3, ambC: "#6f7da0", fog: "#141a2a", lights: 0.8, day: 0.1, water: "#151d2c" },
  winter: { top: "#9aa6b2", bottom: "#e4e8ec", sun: [80, 60, 90], sunC: "#eef2f6", sunI: 1.0, amb: 0.75, ambC: "#dfe4ea", fog: "#d6dbe0", lights: 0, day: 0.9, water: "#5d6d78" },
};

const Scene3D: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const K = kitClock(p, useCurrentFrame());
  const t = m.t;
  const P = p.beat.params as Params;
  const ev = moments(p, m.at, m.end);
  const e = (name?: string) => (name ? (ev[name] !== undefined ? ev[name]! : m.at(name, 1e9)) : 1e9);
  const fig = (n?: string) => figOf(p, n);
  const end = Math.max(m.end, 30);
  const phase = P.phase ?? "day";
  const cut = phase === "cut", lab = phase === "lab";
  const outdoor = !cut && !lab;
  const sky = SKIES[phase] ?? SKIES.day!;
  const lightsK = P.lightsAt ? 0.3 + 0.7 * cue(t, e(P.lightsAt), 24) : sky.lights;

  // the collapse
  let c = P.failed ? 1 : 0;
  if (outdoor && P.failAt) {
    const s0 = e(P.failAt);
    const from = P.failFrom ?? 0, to = P.failTo ?? 1;
    c = t < s0 ? from : from + (to - from) * Math.min(1, (t - s0) / Math.max(20, end - s0));
  }

  // the camera: a→b drift; with c, a move to c on the beat's last camera word
  const S = SHOTS[P.shot ?? "wide"] ?? SHOTS.wide!;
  const cams = ((p.beat.params as { camera?: { sec?: number; at?: string; size?: string }[] }).camera ?? []);
  const camWord = cams.length > 1 ? cams[cams.length - 1]!.at : undefined;
  const fov = S.fov ?? 42;
  let keys: CamKey[];
  if (S.c && S.lc && camWord && e(camWord) < 1e8) {
    const f = Math.max(8, e(camWord));
    keys = [{ f: 0, pos: S.a, look: S.la, fov }, { f: Math.max(4, f - 6), pos: S.b, look: S.lb, fov, orbit: S.orbit }, { f: f + 26, pos: S.c, look: S.lc, fov },
      { f: Math.max(f + 30, end + 10), pos: [S.c[0] + (S.c[0] - S.lc[0]) * 0.04, S.c[1] + 0.05, S.c[2] + (S.c[2] - S.lc[2]) * 0.04], look: S.lc, fov }];
  } else {
    // the script's shot sizes narrow or widen the lens on their words
    const FOVK: Record<string, number> = { wide: 1, medium: 0.8, close: 0.62, extreme: 0.48 };
    const base = FOVK[cams[0]?.size ?? "wide"] ?? 1;
    const lerpV = (u: number): { pos: V3; look: V3 } => ({ pos: [S.a[0] + (S.b[0] - S.a[0]) * u, S.a[1] + (S.b[1] - S.a[1]) * u, S.a[2] + (S.b[2] - S.a[2]) * u], look: [S.la[0] + (S.lb[0] - S.la[0]) * u, S.la[1] + (S.lb[1] - S.la[1]) * u, S.la[2] + (S.lb[2] - S.la[2]) * u] });
    const ks: CamKey[] = [{ f: 0, ...lerpV(0), fov }];
    let cur = fov;
    for (const cm of cams.slice(1)) {
      const f = cm.at ? e(cm.at) : (cm.sec ?? 0) * 30;
      if (f >= 1e8 || f <= 2) continue;
      const nf = fov * (FOVK[cm.size ?? "wide"] ?? 1) / base;
      if (Math.abs(nf - cur) < 0.5) continue;
      const f0 = Math.max(ks[ks.length - 1]!.f + 2, f - 10);
      ks.push({ f: f0, ...lerpV(f0 / (end + 10)), fov: cur });
      ks.push({ f: f + 14, ...lerpV((f + 14) / (end + 10)), fov: nf });
      cur = nf;
    }
    ks.push({ f: Math.max(ks[ks.length - 1]!.f + 2, end + 10), ...lerpV(1), fov: cur, orbit: S.orbit });
    keys = ks;
  }
  if (P.cutAt && P.cutShot && e(P.cutAt) < 1e8) {
    const S2 = SHOTS[P.cutShot] ?? S;
    const fc = Math.max(6, e(P.cutAt));
    const mid = (u: number): { pos: V3; look: V3 } => ({ pos: [S.a[0] + (S.b[0] - S.a[0]) * u, S.a[1] + (S.b[1] - S.a[1]) * u, S.a[2] + (S.b[2] - S.a[2]) * u], look: [S.la[0] + (S.lb[0] - S.la[0]) * u, S.la[1] + (S.lb[1] - S.la[1]) * u, S.la[2] + (S.lb[2] - S.la[2]) * u] });
    keys = [{ f: 0, ...mid(0), fov: S.fov ?? 42 }, { f: fc - 1, ...mid(1), fov: S.fov ?? 42 }, { f: fc, pos: S2.a, look: S2.la, fov: S2.fov ?? 42, cut: true },
      { f: Math.max(fc + 2, end + 10), pos: S2.b, look: S2.lb, fov: S2.fov ?? 42 }];
  }
  const failF = P.failAt ? e(P.failAt) : 1e9;
  const shake = !lab && P.failAt && t >= failF ? Math.max(0, 1 - (t - failF) / 18) * (cut ? 0.05 : 0.25) : 0;
  if (shake > 0) keys = keys.map((k) => ({ ...k, pos: [k.pos[0] + Math.sin(t * 3.1) * shake, k.pos[1] + Math.cos(t * 2.7) * shake * 0.7, k.pos[2]] as V3 }));

  // ramps
  const stress = Math.max(P.stressAt ? cue(t, e(P.stressAt), 40, (x) => x) * 0.45 : 0, P.redAt ? cue(t, e(P.redAt), 16) : 0);
  const dim = P.dimAt ? cue(t, e(P.dimAt), 14) * 0.45 : 0;
  const silentDim = P.silent && cut ? 0 : 0;
  const tagText = P.principle ? "general principle" : P.reported ? "as reported" : undefined;

  // the clock
  const secs = parseFloat(fig("secs") || "0") || 0;
  const clockStart = P.clockAt ? e(P.clockAt) : 1e9;
  const clockFrom = P.clockFrom ?? 0;
  const clockRate = P.shot === "far" && !P.clockFrom ? Math.max(1, secs / Math.max(1, (end - clockStart) / 30)) : 1;
  const elapsed = P.clockStop ? secs : Math.min(secs, clockFrom + Math.max(0, (t - clockStart) / 30) * clockRate);
  const year0 = parseFloat(fig("from") || "0") || 0, year1 = parseFloat(fig("to") || "0") || 0;
  const yearK = P.yearAt ? Math.min(1, Math.max(0, (t - e(P.yearAt)) / Math.max(30, end - e(P.yearAt) - 10))) : 0;

  const backdrop = cut ? (P.dusk ? { top: "#1d2a4a", bottom: "#d9825a" } : { top: "#5f8fc4", bottom: "#cfd9e2" }) : lab ? { top: "#2a2d33", bottom: "#121317" } : { top: sky.top, bottom: sky.bottom };
  const fog = cut ? { color: P.dusk ? "#6d6a7a" : "#c9d6e2", near: 60, far: 380 } : lab ? { color: "#15161a", near: 20, far: 70 } : { color: sky.fog, near: 120, far: 520 };

  return (
    <DisasterStage look="nightGrid" floor={false} dof={0} shadowBox={cut ? 10 : lab ? 30 : 90} light={cut ? 0.7 : 0.9} backdrop={backdrop} fog={fog} vignette={0.45} bloom={cut ? 0.6 : 0.7}
      overlay={
        <Overlay text={tagText}>
          {P.caption === "date" && <MonoCaption t={t} at={P.captionAt ? e(P.captionAt) - 10 : -80} text={`POINT PLEASANT, W. VA. · DECEMBER ${fig("year")}`} top={104} size={34} />}
          {P.caption === "date" && <MonoCaption t={t} at={P.captionAt ? e(P.captionAt) : 10} text="SILVER BRIDGE · DUSK · RUSH HOUR" top={164} size={30} color={ICE} />}
          {P.tag && <Readout x={1240} y={150} label={P.tag.label} k={cue(t, e(P.tag.at), 12)} value={countText(fig(P.tag.fig), cue(t, e(P.tag.at), 20))} />}
          {P.tolls && <Readout x={1240} y={150} label="PEOPLE KILLED" k={cue(t, e(P.tolls.at), 12)} value={fig(P.tolls.a)} />}
          {P.tolls && <Readout x={1240} y={350} label="PEOPLE INJURED" k={cue(t, e("injured"), 12)} value={fig(P.tolls.b)} color={YEL} size={64} />}
          {P.yearAt && t >= e(P.yearAt) && year1 > 0 && <Readout x={1300} y={150} label="YEAR" k={1} value={String(Math.round(year0 + (year1 - year0) * yearK))} color={YEL} />}
          {P.chapter && <ChapterCard t={t} text={P.chapter} />}
          {P.noteAt && P.note && <Chip t={t} at={e(P.noteAt)} text={P.note2At && t < e(P.note2At) ? P.note.split(" · ")[0]! : P.note} x={150} y={P.chapter ? 190 : 110} size={34} />}
          {P.quote && <Chip t={t} at={e("Witnesses")} text={P.quote} x={150} y={110} size={34} />}
          {P.crossTag && <Chip t={t} at={e(P.crossTag.at)} text={P.crossTag.text} x={1180} y={160} red struck={cue(t, e(P.crossTag.at) + 14, 10)} />}
          {P.causeTags && <CauseTags t={t} tags={P.causeTags.map((x) => ({ at: e(x.at), text: x.text, red: x.red }))} />}
          {P.barTagAt && cut && <Chip t={t} at={e(P.barTagAt)} text="EYEBAR 330 · JOINT C13N" x={150} y={110} red size={36} />}
          {P.loadAt && <LoadPlate t={t} at={e(P.loadAt)} more={e("again")} year={fig("year")} />}
          {P.clockAt && t >= clockStart && (
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <DisasterLookProvider value={RECIPE}><MissionClock x={1330} y={P.tag ? 420 : 190} size={420} seconds={elapsed} label="elapsed" t={t} /></DisasterLookProvider>
            </svg>
          )}
          {P.ringAt && t >= e(P.ringAt) && <Ring t={t} at={e(P.ringAt)} />}
          {dim > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${dim + silentDim})` }} />}
          {P.failAt && t >= failF && t < failF + 8 && <AbsoluteFill style={{ background: `rgba(255,236,210,${0.5 * (1 - (t - failF) / 8)})` }} />}
          <SourceLine p={p} y={980} />
        </Overlay>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={keys[keys.length - 1]!.look} range={cut ? 8 : 60} />
      <directionalLight position={cut ? [6, 10, 9] : lab ? [10, 20, 10] : sky.sun} intensity={cut ? (P.dusk ? 1.0 : 1.3) : lab ? 0.6 : sky.sunI} color={cut ? (P.dusk ? "#ffb27a" : "#fff1dc") : lab ? "#e6f0ff" : sky.sunC} castShadow />
      <ambientLight intensity={cut ? 0.3 : lab ? 0.45 : sky.amb} color={cut ? (P.dusk ? "#7f8fc0" : "#9fb0c8") : lab ? "#cfdaea" : sky.ambC} />
      {cut && <pointLight position={[-4, 3, 6]} intensity={P.dusk ? 25 : 18} distance={30} color={P.dusk ? "#7aa0ff" : "#cfe0ff"} />}
      {outdoor && <OutdoorWorld t={t} P={P} K={K} e={e} c={c} sky={sky} lights={lightsK} stress={stress} />}
      {cut && <JointWorld t={t} P={P} e={e} K={K} stress={stress} />}
      {lab && <LabWorld t={t} P={P} e={e} K={K} />}
    </DisasterStage>
  );
};

// ---------------------------------------------------------------- outdoors: the bridge, the river, the towns
const ANCHORS: Record<string, V3> = {
  chainMid: [-24, 13.9, CZ], pp: [92, 6, 14], kanawha: [80, 1, -60], kanauga: [-95, 5.5, 10], ohioTower: [OT, 23, 0], wvTower: [WT, 23, 0], joint: J,
};
const OutdoorWorld: React.FC<{ t: number; P: Params; K: (n: number) => number; e: (n?: string) => number; c: number; sky: Sky; lights: number; stress: number }> = ({ t, P, K, e, c, sky, lights, stress }) => {
  const f = K(t);
  const winter = P.phase === "winter";
  const dusk = P.phase === "dusk" || P.phase === "after";
  const chainGlow = P.chainGlowAt ? cue(t, e(P.chainGlowAt), 16) * (1 - cue(t, e(P.chainGlowAt) + 60, 30) * 0.6) : 0;
  const path = (P.pathAt ?? []).map((w) => cue(t, e(w), 10));
  const pins = P.pinsAt && t >= e(P.pinsAt) ? Math.min(0.99, (t - e(P.pinsAt)) / 50) : 0;
  const sheen = P.paintAt ? Math.min(1, Math.max(0, (t - e(P.paintAt)) / 70)) : 0;
  const rock = P.rockAt && t >= e(P.rockAt) ? Math.sin((t - e(P.rockAt)) * 0.12) * 0.012 : 0;
  const hide = P.downAt && t >= e(P.downAt) ? 73 - (t - e(P.downAt)) * 2.4 : 999;
  const xr = P.xrayAt ? cue(t, e(P.xrayAt), 12) : 0;
  const beam = P.beamAt ? cue(t, e(P.beamAt), 10) : 0;
  const label = (l: Lab, key: string) => {
    if (t < e(l.at)) return null;
    const pos = l.code === "joint" ? J : ANCHORS[l.anchor ?? "joint"] ?? J;
    const off: V3 = l.anchor === "chainMid" ? [0, -3.2, 1.6] : [1.5, 3, 1];
    const text = l.code === "joint" ? "JOINT C13N" : l.text ?? "";
    const sub = l.code === "joint" ? "NORTH CHAIN · OHIO SIDE SPAN" : l.sub;
    return <Label3D key={key} at={pos} offset={l.code === "joint" ? [-2.5, 2.2, 1] : off} text={text} sub={sub} start={K(e(l.at))} color="#ffffff" px={42} />;
  };
  const otherScene = P.otherBridge;
  return (
    <group>
      <Ocean frame={f} size={900} segments={120} color={sky.water} waves={{ amp: 0.05, length: 8, speed: 0.4 }} y={0} />
      {!otherScene && !P.twin && <Land lights={lights} xmas={dusk ? lights : 0} day={sky.day} winter={winter} />}
      <Clouds f={f} color={P.phase === "after" ? "#2a3048" : dusk ? "#c98a86" : winter ? "#c4cad0" : "#f4f6f8"} shade={P.phase === "after" ? "#1c2134" : dusk ? "#6d5a73" : winter ? "#a7afb6" : "#d5dde5"} />
      {(otherScene || P.twin) && (
        <group>
          <mesh position={[0, -0.4, -200]} receiveShadow><boxGeometry args={[1000, 1, 300]} /><meshStandardMaterial color="#e9edf0" roughness={0.95} /></mesh>
          {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-300 + i * 100, 0, -360]} scale={[80, 40 + (i % 3) * 12, 40]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#8f979c" roughness={1} /></mesh>)}
        </group>
      )}
      {otherScene ? (
        <group>
          {P.shot !== "otherjoint" && <TrussBridge2 hot={P.redAt ? cue(t, e(P.redAt), 10) : 0} />}
          {P.inspector && P.shot !== "otherjoint" && <Person3D position={[3, 12.1, 2.2]} h={1.75} vest yaw={0.6} lamp arm={0.5 + 0.3 * Math.sin(t * 0.05)} />}
          {P.shot === "otherjoint" && <group position={[0, 0, 0]} />}
        </group>
      ) : (
        <SilverBridge c={c} f={f} cars={P.cars ?? "none"} lights={dusk ? 0.9 : 0} stress={stress} chainGlow={Math.max(chainGlow, P.ghostCableAt ? 0 : 0)} northOnly={P.chainGlowAt === "north"}
          path={path} pins={pins} paint={sheen} rockL={rock} hide={hide} barriers={P.twin && P.closeAt ? t >= e(P.closeAt) : false} bunting={P.bunting} steelColor={winter ? "#a9b0b6" : "#c3c8cd"} />
      )}
      {/* a wire cable's ghost (b-type): appears and fades out */}
      {P.ghostCableAt && t >= e(P.ghostCableAt) && t < e(P.ghostCableAt) + 50 && (
        <group>
          {Array.from({ length: 20 }, (_, i) => {
            const x0 = OT + (i * 70) / 20, x1 = OT + ((i + 1) * 70) / 20;
            const y = (x: number) => 10.8 + 11.2 * (x / 35) ** 2;
            const o = Math.round(0.7 * Math.min(1, (t - e(P.ghostCableAt!)) / 10) * Math.min(1, (e(P.ghostCableAt!) + 50 - t) / 14) * 10) / 10;
            return o > 0 ? <Member key={i} a={[x0, y(x0), CZ + 0.8]} b={[x1, y(x1), CZ + 0.8]} t={0.12} material={glow("#9fd3ff", o)} /> : null;
          })}
        </group>
      )}
      {/* boats */}
      {P.phase === "opening" && <Boat x={-10 + f * 0.03} z={20} kind="stern" f={f} />}
      {(P.shot === "orbit" || P.shot === "wide" || P.shot === "town") && P.phase !== "opening" && !P.failed && <Boat x={20 - f * 0.02} z={-24} kind="tow" lamp={dusk ? 1 : 0} f={f} />}
      {P.rescue && [[-12, 14], [6, 22], [18, 8], [-28, 26], [30, 30]].map(([x, z], i) => <Boat key={i} x={x! + Math.sin(f * 0.01 + i) * 2} z={z!} kind="rescue" lamp={0.8 + 0.2 * Math.sin(f * 0.2 + i)} f={f} />)}
      {P.rescue && <mesh position={[-5 + 20 * Math.sin(f * 0.01), 0.1, 18]} rotation={[-Math.PI / 2, 0, 0]} material={glow("#fff6d8", 0.35)}><circleGeometry args={[3, 24]} /></mesh>}
      {P.rescue && P.tolls && t >= e(P.tolls.at) && (
        <group position={[66, 5.2, 14]} rotation={[0, -0.9, 0]}>
          <mesh position={[0, 0.8, 0]}><boxGeometry args={[2.6, 1.7, 0.2]} /><meshStandardMaterial color="#6b5a44" roughness={0.5} metalness={0.6} /></mesh>
          <mesh position={[0, -0.2, 0]}><boxGeometry args={[0.4, 1, 0.3]} /><meshStandardMaterial color="#55585c" /></mesh>
        </group>
      )}
      {/* dust and spray */}
      {P.dustAt && t >= e(P.dustAt) && [-50, -20, 0, 20].map((x, i) => (
        <Smoke key={x} frame={t - e(P.dustAt!) + i * 6} at={[x, 0.5, 0]} height={10} width={9} count={20} life={130} color="#c9cdd2" opacity={0.55} wind={[0.4, 0, 0]} seed={`sp${i}`} />
      ))}
      {P.failAt && c > 0.04 && c < 0.6 && <Debris progress={Math.min(1, (c - 0.04) / 0.2)} at={J} count={40} dir={[-0.4, -1, 0.3]} speed={3} size={0.25} seconds={2} slow={0.6} floor={0.1} color="#9aa1a8" seed="c13n" />}
      {/* people */}
      {P.crowd && (
        <group>
          {Array.from({ length: 16 }, (_, i) => (
            <Person3D key={i} position={[70 + (i % 4) * 1.2 + Math.sin(f * 0.01 + i) * 0.5, 5, -6 + i * 1.6]} h={0.6} yaw={-1.5 + (i % 3) * 0.4} color={["#5b6b82", "#8a7a68", "#4f6b5c", "#6e5b7a", "#3f4a5c"][i % 5]} look={i % 3 === 0 ? 0.3 : 0} />
          ))}
        </group>
      )}
      {P.inspector && !otherScene && (
        <group>
          <Person3D position={[-26.2, DECK + 0.02, 0]} h={0.6} vest yaw={0.5} arm={1.6} look={0.45} lamp />
          {beam > 0 && <Member a={[-26.3, DECK + 0.47, 0.05]} b={[-40.2, 19.75, CZ + 0.42]} t={0.12} material={glow("#fff3c4", Math.round(beam * 8) / 10)} />}
          {beam > 0 && <mesh position={[-40.25, 19.8, CZ + 0.44]} rotation={[0, 0.3, 0]} material={glow("#fff3c4", Math.round(beam * 7) / 10)}><circleGeometry args={[0.16, 18]} /></mesh>}
        </group>
      )}
      {xr > 0.05 && <mesh position={[J[0], J[1] - 0.12, J[2]]} material={glow("#ff2a1a", Math.round(xr * 9) / 10)}><sphereGeometry args={[0.22, 12, 10]} /></mesh>}
      {xr > 0.05 && <mesh position={J}><sphereGeometry args={[0.7, 16, 12]} /><meshStandardMaterial color="#9fd3ff" transparent opacity={0.25 * xr} depthWrite={false} /></mesh>}
      {(P.label || P.labels) && [...(P.label ? [P.label] : []), ...(P.labels ?? [])].map((l, i) => label(l, `l${i}`))}
      {P.measureAt && null}
      {P.otherBridge && P.shot === "otherjoint" && null}
      <OtherJointInset P={P} t={t} e={e} />
      {void OHIO_TOP}
      {void deckY}
    </group>
  );
};

/** The "other bridge" joint close-ups (w-train, w-critical) use the joint set in winter light. */
const OtherJointInset: React.FC<{ P: Params; t: number; e: (n?: string) => number }> = ({ P, t, e }) => {
  if (!(P.otherBridge && P.shot === "otherjoint")) return null;
  const red = Math.max(P.redAt ? cue(t, e(P.redAt), 10) * (1 - cue(t, e(P.redAt) + 30, 20) * 0.5) : 0, P.stressAt ? cue(t, e(P.stressAt), 12) * 0.45 : 0);
  const gauge = P.measureAt ? cue(t, e(P.measureAt), 14) : 0;
  return (
    <group position={[0, 14, 0]}>
      <EyebarJoint winter stress={red} />
      <mesh position={[0, -3.2, 2.2]}><boxGeometry args={[10, 0.2, 2.6]} /><meshStandardMaterial color="#4b5259" roughness={0.6} metalness={0.6} /></mesh>
      <Person3D position={[-2.6, -3.1, 2.4]} h={4.6} vest yaw={0.9} lamp arm={0.9 + 0.2 * Math.sin(t * 0.06)} />
      {gauge > 0.02 && <mesh position={[0.6 + (1 - gauge) * 1.5, -1.3, 0.85]} material={glow("#ffd400", 0.9)}><boxGeometry args={[0.5, 0.35, 0.25]} /></mesh>}
    </group>
  );
};

/** The ring drawn over joint C13N (screen space, centred where the close shot frames it). */
const Ring: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = cue(t, at, 14);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <circle cx={960} cy={540} r={150 + (1 - k) * 80} fill="none" stroke={RED} strokeWidth={10} opacity={k} strokeDasharray={`${k * 950} 1000`} />
    </svg>
  );
};

/** The traffic load plate: one bar for the cars of the year the bridge opened, one for the sixties (no figures). */
const LoadPlate: React.FC<{ t: number; at: number; more: number; year: string }> = ({ t, at, more, year }) => {
  const k = cue(t, at, 30), k2 = cue(t, more, 30);
  if (t < at - 6) return null;
  return (
    <div style={{ position: "absolute", left: 1200, top: 150, width: 560, background: "rgba(12,14,16,0.88)", border: `3px solid ${YEL}`, borderRadius: 8, padding: "14px 24px" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: ICE, letterSpacing: 3 }}>TYPICAL LOADS</div>
      {[[year, 0.3], ["THE SIXTIES", 0.3 + 0.55 * k + 0.12 * k2]].map(([l, v], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }}>
          <div style={{ width: 210, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: "#ffffff" }}>{l as string}</div>
          <div style={{ height: 34, width: 280 * (v as number), background: i ? RED : YEL }} />
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- the joint up close
const JointWorld: React.FC<{ t: number; P: Params; e: (n?: string) => number; K: (n: number) => number; stress: number }> = ({ t, P, e, K, stress }) => {
  const f = K(t);
  const failF = P.failAt ? e(P.failAt) : 1e9;
  const split = P.failed && !P.replay ? 1 : P.failAt ? cue(t, failF, 8) : 0;
  const tear = P.tearAt ? cue(t, e(P.tearAt), 10) : P.failed && !P.replay ? 1 : 0;
  const slip = P.slipAt ? cue(t, e(P.slipAt), 22) : 0;
  const twist = P.twistAt ? cue(t, e(P.twistAt), 18) : 0;
  const open = P.openAt ? cue(t, e(P.openAt), 24) : 0;
  const crack = P.crackAt ? cue(t, e(P.crackAt), 30) : P.failAt || P.stressAt === "lower" || P.redAt ? 0.6 : 0;
  const xr = P.xrayAt ? cue(t, e(P.xrayAt), 12) : 0;
  const cover = (P.coverAt ?? []).map((w, i) => cue(t, e(w), 8) * (1 - cue(t, e((P.coverAt ?? [])[i + 1]) , 8) * 0.4));
  const pair = P.pairAt ? cue(t, e(P.pairAt), 10) : 0;
  const tag = P.barTagAt ? cue(t, e(P.barTagAt), 10) : 0;
  const cyc = P.cycleAt && t >= e(P.cycleAt) ? 0.5 + 0.5 * Math.sin((t - e(P.cycleAt)) * (0.18 + 0.002 * (t - e(P.cycleAt)))) : 0;
  const pulse = Math.max(P.pulseAt ? cue(t, e(P.pulseAt), 10) * (0.5 + 0.5 * Math.sin(t * 0.3)) : 0, cyc);
  const st = Math.max(stress, cyc * 0.45);
  const insp = P.inspTagAt ? cue(t, e(P.inspTagAt), 14) : 0;
  const beam = P.beamAt ? cue(t, e(P.beamAt), 10) : 0;
  const hidden = P.hiddenRedAt ? cue(t, e(P.hiddenRedAt), 10) : 0;
  const swing = beam > 0 ? Math.sin(t * 0.04) * 0.6 : 0;
  return (
    <group>
      {P.dusk && Array.from({ length: 30 }, (_, i) => <mesh key={i} position={[-30 + i * 2.1, -11.5, -20 - (i % 4) * 3]} material={glow(["#fff2c6", "#ff3020"][i % 2]!, 0.8)}><sphereGeometry args={[0.12, 8, 6]} /></mesh>)}
      <JointBackdrop dusk={P.dusk} />
      <EyebarJoint crack={crack} split={split} tear={tear} slip={slip} twist={twist} open={open} stress={st} xray={xr} cover={cover} pair={pair} tag330={tag} pulse={pulse} inspTag={insp} />
      {P.failAt && t >= failF && <Debris progress={Math.min(1, (t - failF) / 40)} at={[-0.6, -0.9, 0.3]} count={36} dir={[-0.3, -0.6, 0.7]} speed={2.4} size={0.06} seconds={1.6} slow={0.5} floor={-11} color="#9aa1a8" seed="eye" />}
      {beam > 0 && (
        <group position={[7, 4, 9]} rotation={[0, 0, 0]}>
          <mesh position={[-3.4 + swing, -2, -4.6]} rotation={[0.9, 0.2 + swing * 0.2, 0.75]} material={glow("#fff3c4", Math.round(beam * 3) / 10)}><coneGeometry args={[1.3, 11, 24, 1, true]} /></mesh>
        </group>
      )}
      {hidden > 0.05 && <pointLight position={[-0.4, -0.8, 0.22]} intensity={6 * hidden} distance={3} color="#ff2a1a" />}
      {hidden > 0.05 && <mesh position={[-0.5, -0.85, 0.32]} material={glow("#ff2a1a", Math.round(hidden * 7) / 10)}><sphereGeometry args={[0.14, 10, 8]} /></mesh>}
      {void f}
    </group>
  );
};

// ---------------------------------------------------------------- the investigators' hangar
const LabWorld: React.FC<{ t: number; P: Params; e: (n?: string) => number; K: (n: number) => number }> = ({ t, P, e, K }) => {
  const f = K(t);
  const lamps = P.lampsAt ? cue(t, e(P.lampsAt), 14) : 1;
  const dim = P.dimAt ? cue(t, e(P.dimAt), 20) : 0;
  const crane = P.craneAt ? cue(t, e(P.craneAt), 60) : 1;
  const tag = P.barTagAt ? cue(t, e(P.barTagAt), 10) : 0;
  const face = P.shot === "face";
  return (
    <group>
      {face ? (
        <group>
          <mesh position={[0, -1.2, 0]}><boxGeometry args={[12, 0.2, 8]} /><meshStandardMaterial color="#3a3d42" roughness={0.9} /></mesh>
          <group position={[0, -1.3, -12]}><Hangar lamps={1} dim={0} crane={1} tagBar={0} f={f} people /></group>
          <SplitEye mag={P.magAt ? cue(t, e(P.magAt), 12) : 0} bright={P.brightAt ? cue(t, e(P.brightAt), 10) : 0} f={f} />
          <pointLight position={[-1.6 + Math.sin(t * 0.03) * 0.4, 3.0, 0.6]} intensity={40} distance={10} color="#fff3dc" />
          <mesh position={[-1.6 + Math.sin(t * 0.03) * 0.4, 3.1, 0.6]} material={glow("#fff3dc", 0.9)}><sphereGeometry args={[0.15, 10, 8]} /></mesh>
        </group>
      ) : (
        <Hangar lamps={lamps} dim={dim} crane={crane} tagBar={tag} f={f} people={!!P.investigators} />
      )}
      {!face && <pointLight position={[-2.8, 3, 2]} intensity={tag > 0.05 ? 20 : 0} distance={8} color="#fff3dc" />}
      {!face && tag > 0.05 && <Label3D at={[-2.8, 0.2, 0.5]} offset={[0.5, 1.2, 0.6]} text="EYEBAR 330" sub="JOINT C13N · NORTH CHAIN" start={K(e(P.barTagAt))} color="#ffffff" px={40} />}
    </group>
  );
};

export { ANTON, RED };
export default Scene3D;
