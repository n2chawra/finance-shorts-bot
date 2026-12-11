// Screen (3D, close): the captain's windscreen from outside the nose (`WindscreenFrame`): the glass laid over its
// frame from outside, a ring of bolts round its edge, the dark cockpit behind, air streaming past. Modes:
//   burst  push in from "windscreen" as the glass bulges; on "burst" it blows off back along the airflow (never at the
//          camera), the altitude plate lands, air pours out, and on "pulled" the captain is drawn out through the frame
//          and folded back over the nose (PilotOut) as the camera eases back to show all of him;
//   count  bolt after bolt lights amber round the ring as the counter runs to the thin ones; one slow push onto the lit
//          top-right corner on "thin", held while the shafts show, TOO THIN;
//   strip  as the jet climbs the cabin pressure pushes, a slow push onto the bulging corner, the shafts pull out red,
//          and on "let" the glass goes off along the airflow as the camera eases back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, glow, PilotOut, WindscreenFrame, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, INK, moments, Over, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
const num = (s: string) => { const n = parseInt(s.replace(/[^0-9]/g, ""), 10); return Number.isFinite(n) ? n : 0; };
const MED = { pos: [0.3, 0.2, 5.4] as V3, look: [0, 0.05, 0] as V3, fov: 40 };
// the top-right corner from the side, so the glass's thickness and the bolts' shafts behind it read
const CORNER = { pos: [1.6, 0.85, 1.85] as V3, look: [0.42, 0.3, -0.05] as V3, fov: 38 };
const BURST = { pos: [0.3, 0.2, 3.4] as V3, look: [0, 0.05, 0] as V3, fov: 40 };
const OUT = { pos: [-0.35, 0.45, 4.9] as V3, look: [-0.45, 0.25, 0] as V3, fov: 42 };
const LEAVE = { pos: [1.1, 0.5, 4.3] as V3, look: [-0.35, 0.2, 0] as V3, fov: 42 };
const FLY: V3 = [-2.9, 0.55, 0.9];
const k = (a: { pos: V3; look: V3; fov: number }, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

/** Air streaking past the nose (and, after the burst, pouring out of the opening). */
const Air: React.FC<{ t: number; out: number }> = ({ t, out }) => (
  <group>
    {Array.from({ length: 14 }, (_, i) => {
      const ph = ((t / 14 + i * 0.29) % 1);
      const y = -1.6 + (i % 7) * 0.5;
      return <mesh key={i} position={[2.6 - 5.2 * ph, y, 0.35 + 0.1 * (i % 3)]} rotation-z={Math.PI / 2} material={glow("#ffffff", 0.35 * Math.sin(ph * Math.PI))}><cylinderGeometry args={[0.006, 0.006, 0.9, 5]} /></mesh>;
    })}
    {out > 0 && Array.from({ length: 20 }, (_, i) => {
      const ph = ((t / 10 + i * 0.37) % 1);
      const x = -0.6 + (i % 5) * 0.3, y = -0.35 + Math.floor(i / 5) * 0.23;
      return <mesh key={`o${i}`} position={[x - 1.2 * ph, y + 0.2 * ph, 0.2 + 1.4 * ph]} rotation-x={Math.PI / 2} material={glow("#e8f3ff", 0.6 * out * (1 - ph))}><cylinderGeometry args={[0.012, 0.012, 0.5, 5]} /></mesh>;
    })}
  </group>
);

const Screen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "burst";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);
  const total = num(fig("all")) || 90;
  let keys: CamKey[];
  let lit = 0, bulge = 0, blow = 0, hot = 0, push = 0, out = 0, flash = 0, pilot = 0;
  if (mode === "burst") {
    const w = e("windscreen"), b = e("burst"), r = e("rushing");
    hot = 0.5 + 0.5 * cue(t, w, 6);
    bulge = cue(t, Math.min(w, 2), Math.max(6, b - Math.min(w, 2)), (x) => x);
    blow = cue(t, b, 22, (x) => x);
    out = cue(t, b + 4, 10); // the cabin air pours out the moment the glass goes
    flash = t >= b && t < b + 6 ? 1 - (t - b) / 6 : 0;
    const pl = e("pulled"), hw = pl + 15; // "halfway" follows "pulled" by about half a second
    pilot = cue(t, pl - 4, Math.max(18, hw + 8 - (pl - 4)), (x) => x);
    // medium → close from "windscreen" onto "burst"; hold; ease back from "rushing" to frame all of him by "halfway"
    keys = [k(MED, 0), k(MED, Math.min(w, b - 18)), k(BURST, b + 4), k(BURST, r), k(OUT, Math.max(r + 24, hw)), k(OUT, end + 10)];
  } else if (mode === "count") {
    const of = e("of"), th = e("thin"), tr = e("threads");
    const thin = num(fig("thin"));
    lit = Math.round(thin * cue(t, 0, Math.max(8, of), (x) => x));
    bulge = 0.2 * cue(t, th, 12) + 0.3 * cue(t, tr, 12);
    const ha = e("hair");
    // one slow push from "hair" onto the lit corner, landing on "thin", then held while the shafts show
    keys = [k(MED, 0), k(MED, Math.min(e("of") + 6, ha, th - 36)), k(CORNER, th + 8), k(CORNER, end + 10)];
  } else {
    const cl = e("climbed"), pu = e("push"), gr = e("grew"), tr = e("threads"), le = e("let");
    lit = num(fig("thin")) || 0;
    push = cue(t, pu, 8);
    bulge = 0.2 * cue(t, cl, 12) + 0.4 * cue(t, gr, 14) + 0.4 * cue(t, tr, 8);
    hot = cue(t, gr, 10);
    blow = cue(t, le, 22, (x) => x);
    flash = t >= le && t < le + 6 ? 1 - (t - le) / 6 : 0;
    out = cue(t, le + 6, 8);
    // a slow push from "climbed" onto the corner, landing on "grew"; held while the threads strip and the glass goes
    // a slow push from the first words onto the corner, landing on "grew"; held while the threads strip; on
    // "threads" a slow ease back so the glass is seen leaving whole on "let"
    keys = [k(MED, 0), k(MED, Math.min(8, gr - 60)), k(CORNER, gr + 8), k(CORNER, tr), k(LEAVE, Math.max(le + 14, tr + 36)), k(LEAVE, end + 30)];
  }
  const thinTxt = fig("thin");
  const countK = mode === "count" ? cue(t, 0, Math.max(8, e("of")), (x) => x) : 1;
  const altK = mode === "strip" ? 0.6 + 0.4 * cue(t, 0, Math.max(10, e("let")), (x) => x) : 1;
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.4} shadowBox={6} light={1.0}
      backdrop={{ top: "#3a6ea8", bottom: "#c9def0" }} fog={{ color: "#c2d8ec", near: 10, far: 40 }} vignette={0.45} bloom={0.6}
      overlay={
        <Over t={t} flash={flash}>
          {mode === "burst" && <Readout x={70} y={300} label="ALTITUDE · FT" k={cue(t, e("outward") - 6, 6)} value={countText(fig("alt"), 1)} color={AMBER} t={t} hit={e("outward")} />}
          {mode === "burst" && t >= e("pulled") && <StampHtml t={t} at={e("pulled")} text="HALFWAY OUT" x={90} y={560} size={72} />}
          {mode === "count" && <Readout x={70} y={300} label={`TOO THIN · OF ${fig("all")}`} k={1} value={countText(thinTxt, countK)} color={AMBER} t={t} hit={e("hair")} />}
          {mode === "count" && <Chip t={t} at={e("thin")} text="A HAIR TOO THIN" top={560} size={50} color={AMBER} border={AMBER} />}
          {mode === "count" && <Chip t={t} at={e("threads")} text="BARELY GRIPPING" top={650} size={46} color={INK} border={RED} />}
          {mode === "strip" && <Readout x={70} y={300} label="CLIMBING · FT" k={1} value={countText(fig("alt"), altK)} color={AMBER} t={t} hit={e("let")} />}
          {mode === "strip" && <Chip t={t} at={e("push")} text="CABIN PRESSURE" top={560} size={48} color={AMBER} border={AMBER} />}
          {mode === "strip" && <Chip t={t} at={e("threads")} text="THREADS STRIP" top={650} size={48} color={INK} border={RED} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.01} />
      <Focus at={mode === "burst" ? [0, 0, 0] : [0.5, 0.42, 0]} range={4} />
      <directionalLight position={[3, 6, 6]} intensity={1.25} color="#fff3e0" castShadow />
      <ambientLight intensity={0.55} color="#c4d6ea" />
      <WindscreenFrame bolts={total} lit={lit} bulge={bulge} blow={blow} hot={hot} push={push} frame={t} fly={FLY} />
      {mode === "burst" && <PilotOut pos={[-0.15, -0.15, 0.02]} n={[0, 0.25, 1]} back={[-1, 0.45, 0.3]} size={0.85} out={pilot} frame={t} />}
      <Air t={t} out={out} />
    </DisasterStage>
  );
};
export default Screen;
