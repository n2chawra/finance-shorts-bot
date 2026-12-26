// Pipe: "पर कटा पत्थर? यही घोल मिलाकर, पाइप से बाहर बहा ले जाता है।"
// A cut to the bottom of the excavation chamber, close from just behind the cutterhead: its back turning on the
// right, the stone crusher's jaws and the suction grille in the brown slurry. "पत्थर": a lump of rock breaks off the
// face in a puff of silt, comes in through the cutterhead's slot and sinks through the slurry into the crusher's
// jaws. "मिलाकर": the camera eases out to medium as the jaws chew it; it splits into bits that swirl down through the
// grille, going the slurry's colour. "पाइप": at the intake the slurry is sucked into the sliced-open discharge pipe, a
// brown front with crushed rock in it racing back under the bulkhead. "बहा": the camera swings out to the tail and
// looks back down the tunnel: the slurry streams on along the tunnel's pipe, past ring after ring toward the shore.
import React from "react";
import { TermPin } from "../../three/daylight/termpin";
import { Flash } from "./chamber";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import {
  anchorAt, bump, camsFrom, clamp01, DIS_LEN, DIS_PATH, DIS_R, DIS_Z, Feeder, HIDE, k01, KeySeg, lerp, Lump, mix, mw, Puffs, PIPE_END_FROM,
  PIPE_END_LOOK, poseAt, su, REACH0, RINGS_OPEN, SectionPipe, spinAt, TailHoses, TailMachine, TailWorld, TP, TUNNEL_PATH, WorkLamp, A,
} from "./tail";

/** where the rock comes in through the cutterhead, where it settles in the jaws, and the suction intake (machine m) */
const R0: V3 = [0.3, 4.3, -0.55];
const R1: V3 = [-0.85, 4.0, -0.4];
const R2: V3 = [-2.0, 2.15, -0.05];
const INTAKE: V3 = [-2.66, A - 5.95, 0.0];

/** the slurry front along the whole line (metres from the intake): it accelerates away, then streams at its speed */
const frontAt = (t: number) => (t <= 0 ? 0 : t < 56 ? 0.25 * t + 0.012 * t * t : 0.25 * 56 + 0.012 * 56 * 56 + 1.6 * (t - 56));

const Pipe: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = m.end;
  const patthar = m.at("पत्थर", Math.round(end * 0.14));
  const milakar = Math.max(m.at("मिलाकर", Math.round(end * 0.42)), patthar + 14);
  const pipe = Math.max(m.at("पाइप", Math.round(end * 0.58)), milakar + 8);
  const baha = Math.max(m.at("बहा", Math.round(end * 0.72)), pipe + 8);
  const ev = { पत्थर: patthar, मिलाकर: milakar, पाइप: pipe, बहा: baha };

  // ---- the camera: close on the crusher, medium on the intake, wide down the tunnel (parked between words)
  // one medium that holds the whole bottom of the chamber (the cutterhead's back, the crusher, the grille, the intake
  // and the start of the discharge pipe) from "पत्थर" to "पाइप", then one pull out to the wide down the tunnel on "बहा"
  const anchors = {
    chamber: anchorAt([-2.4, 2.6, -0.2], [-15.5, 7.6, 15.2], "medium"),
    tunnel: anchorAt(PIPE_END_LOOK, PIPE_END_FROM, "medium"),
  };
  const cams = camsFrom(p.beat.params, ["chamber", "tunnel"], [
    { sec: 0, size: "medium" }, { at: "बहा", size: "wide" },
  ]);
  // the pan to the discharge line is eased by hand over 1.5 s from "पाइप" (the word camera's 24-frame glide jumped)
  const parked = poseAt(f, ev, cams.slice(0, 1), anchors);
  const end0 = { pos: su(PIPE_END_FROM), look: su(PIPE_END_LOOK) };
  const pe = (() => { const x = clamp01((f - pipe + 2) / 44); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; })();
  const pose = { pos: [lerp(parked.pos[0], end0.pos[0], pe), lerp(parked.pos[1], end0.pos[1], pe), lerp(parked.pos[2], end0.pos[2], pe)] as V3,
    look: [lerp(parked.look[0], end0.look[0], pe), lerp(parked.look[1], end0.look[1], pe), lerp(parked.look[2], end0.look[2], pe)] as V3, fov: parked.fov };

  // ---- the rock: through the cutterhead's slot, down through the slurry, into the jaws, then crushed
  const emerge0 = patthar - 3, emerge1 = patthar + 5;
  const land = Math.min(emerge1 + 22, milakar - 2);
  let rock: V3 | null = null;
  if (f >= emerge0 && f < milakar + 7) {
    if (f < emerge1) { const u = clamp01((f - emerge0) / (emerge1 - emerge0)); rock = [lerp(R0[0], R1[0], u), lerp(R0[1], R1[1], u), lerp(R0[2], R1[2], u)]; }
    else if (f < land) {
      const u = clamp01((f - emerge1) / Math.max(1, land - emerge1)), e = 1 - (1 - u) * (1 - u);
      rock = [lerp(R1[0], R2[0], e), lerp(R1[1], R2[1], e) + 0.08 * Math.sin(u * 5), lerp(R1[2], R2[2], e) + 0.12 * Math.sin(u * 3.4)];
    } else rock = [R2[0], R2[1], R2[2]];
  }
  // the crusher's jaws: an idle chew, harder once the rock is in, fast on "मिलाकर"
  const chew = f >= milakar && f < milakar + 40 ? 0.5 - 0.5 * Math.cos(((f - milakar) / 9) * Math.PI * 2)
    : f >= land && f < milakar ? 0.25 + 0.2 * (0.5 - 0.5 * Math.cos(((f - land) / 14) * Math.PI * 2))
    : 0.15 + 0.12 * (0.5 - 0.5 * Math.cos((f / 18) * Math.PI * 2));
  if (rock && f >= land) rock = [rock[0], rock[1] - 0.08 * chew, rock[2]];
  const rockGone = k01(f, milakar, 6);
  // the bits it breaks into: out a little, then spiralling down through the grille into the intake, taking the slurry's colour
  const bits = Array.from({ length: 12 }, (_, i) => {
    const b0 = milakar + i * 1.5;
    const dur = Math.max(12, pipe + 8 - (milakar + 6)) + i * 2;
    const u = (f - b0 - 6) / dur;
    if (f < b0 || u > 1) return null;
    const ang = (i / 12) * Math.PI * 2;
    const burst: V3 = [R2[0] + 0.32 * Math.cos(ang) * 0.6, R2[1] + 0.25 * Math.sin(ang) - 0.1, R2[2] + 0.32 * Math.sin(ang * 1.3)];
    const out = clamp01((f - b0) / 6);
    const start: V3 = [lerp(R2[0], burst[0], out), lerp(R2[1], burst[1], out), lerp(R2[2], burst[2], out)];
    const w = clamp01(u), e = w * w * (3 - 2 * w);
    const swirl = (1 - e) * 0.35;
    const pos: V3 = [lerp(start[0], INTAKE[0], e) + swirl * Math.cos(f * 0.35 + i), lerp(start[1], INTAKE[1] + 0.1, e), lerp(start[2], INTAKE[2], e) + swirl * Math.sin(f * 0.35 + i)];
    return { pos, size: (0.42 - i * 0.015) * (1 - 0.4 * e), tint: 0.25 + 0.6 * e, rot: [f * 0.15 + i, f * 0.1, i] as V3, i };
  });
  // the intake swallowing: bits of slurry circling in toward the cone from "पाइप"
  const vortex = Array.from({ length: 12 }, (_, i) => {
    if (f < pipe - 2) return null;
    const ph = ((f - pipe) * 0.05 + i / 12) % 1;
    const rr = 0.85 * (1 - ph), th = i * 2.1 + (f - pipe) * 0.4;
    return { pos: [INTAKE[0] + 0.6 * ph + 0.15, INTAKE[1] + 0.25 + rr * Math.sin(th) * 0.6, INTAKE[2] + rr * Math.cos(th)] as V3, s: 0.05 + 0.03 * ((i * 7) % 3), i };
  });

  // ---- the slurry front: none in the line before "पाइप", then racing back through the machine and down the tunnel
  const D = frontAt(f - pipe + 10);
  const spin = spinAt(f);
  const look = pose.look;
  const focus: V3 = look;
  return (
    <TailWorld f={f} pose={pose} focus={focus} bokeh={f < milakar ? 2.6 : 1.6}>
      <TailMachine spin={spin} crush={chew} push={1} ringsBuilt={RINGS_OPEN} erector={Math.PI / 2} reach={REACH0} t={f / 30 + 4}>
        {/* the discharge line inside the machine, sliced open */}
        <SectionPipe id="dis" path={DIS_PATH} z={DIS_Z} r={DIS_R} front={D} t={f} flow={0.55} bits={60} bitSize={2.2} />
        {/* the rock and what it breaks into */}
        {rock && rockGone < 1 ? <Lump at={rock} size={0.85 * (1 - 0.7 * rockGone)} rot={[f * 0.06, f * 0.04 + 1, f * 0.02]} seed="lump" tint={0} f={f} hit={land} /> : null}
        {bits.map((b) => (b ? <Lump key={b.i} at={b.pos} size={b.size} rot={b.rot} seed={`bit${b.i}`} tint={b.tint} /> : null))}
        {vortex.map((v) => (v ? (
          <mesh key={v.i} position={v.pos} scale={v.s}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color={mix("#5a4e40", "#7a5432", 0.4)} roughness={0.7} flatShading /></mesh>
        ) : null))}
        <Puffs f={f} seed="pp" bursts={[
          // silt bursting off the face as the lump breaks away, then a cloud as the jaws split it
          { at: [0.35, 4.3, -0.4], f0: patthar - 2, n: 7, size: 0.22, spread: 0.7, color: "#8c7a62", life: 24 },
          { at: R2, f0: milakar, n: 10, size: 0.34, spread: 0.9, color: "#8a6c4a", life: 26, rise: 0.25 },
          { at: R2, f0: milakar + 9, n: 7, size: 0.28, spread: 0.8, color: "#8a6c4a", life: 22, rise: 0.2 },
        ]} />
        <TermPin at={[-6.2, A - 5.95, DIS_Z + 0.2]} term="पाइप" start={pipe} f={f} offset={[-0.8, 1.8, 0.4]} px={56} badge={0.3} color="#c9581f" />
        <TermPin at={[-2.4, 0.9, 0.6]} term="घोल" start={milakar - 6} end={baha + 6} f={f} offset={[-1.8, -1.4, 0.3]} px={56} badge={0.3} color="#c8822e" />
        {/* "मिलाकर": the jaws bite and the rock bursts */}
        <Flash at={[R2[0], R2[1], R2[2] + 0.5]} k={0.9 * bump(f, milakar, 12)} s={1.8} color="#ffe2b0" />
        <TermPin at={[R2[0] + 0.3, R2[1] + 0.5, R2[2] + 0.6]} term="पत्थर" start={patthar + 4} end={milakar + 10} f={f} offset={[-1.6, 1.6, 0.4]} px={56} badge={0.3} color="#8a8f96" />
        <Feeder drop={0} />
        <KeySeg ang={Math.PI / 2} reach={REACH0} />
        {/* work light over the chamber floor, and one at the tail */}
        <WorkLamp at={[-1.0, 5.2, 3.0]} k={1.2} reach={12} />
        <WorkLamp at={[-9.0, 9.5, 3.5]} k={1} reach={20} />
      </TailMachine>
      {/* the tail hoses and the tunnel's own discharge pipe, sliced: the slurry streams on toward the shore */}
      <TailHoses adv={0} />
      <SectionPipe id="tun" path={TUNNEL_PATH} z={TP.z + TP.r + 0.02} r={TP.r} front={D - DIS_LEN - HIDE} t={f} flow={1.6} bits={150} bitSize={2} />
      {/* a light where the front is, so it reads as it travels */}
      {D > DIS_LEN + HIDE ? <pointLight position={[TP.x0 - (D - DIS_LEN - HIDE) + 2, TP.y + 2.2, TP.z + 3]} intensity={0.35 * bump(f, pipe, 400)} distance={1.6} decay={2} color="#ffe6c0" /> : null}
      <pointLight position={mw([-20, 9.5, 3])} intensity={0.4} distance={2.5} decay={2} color="#ffe9c4" />
    </TailWorld>
  );
};
export default Pipe;
