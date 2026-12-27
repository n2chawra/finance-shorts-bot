// Ebb: "फिर समंदर करीब {fact3} नीचे उतरता है, जहाज़ सूखी कीचड़ पर बैठा रहता है।"
// The same beach as the tide goes out, opening on the Float beat's last framing (the ship just stopped under the wall).
// "समंदर": the water starts draining off the flat, the foam line sliding back down the beach. "नीचे": the camera comes
// down behind the tide gauge post on the mud, looking out to sea past the ship's starboard side: the orange float
// collar rides down the post with the water, the lamps run up to the top, and the sign over the '?' swings down: the
// range from params.fig (with its painted down arrow and the sources line); the sea is pulling back far out. "उतरता":
// the waterline slides down the hull, uncovering the red bottom from bow to stern. "सूखी": the mud round the ship
// shines with left-behind water, then dries lighter. "बैठा": the camera moves in to a medium on the bow: the whole ship
// sits upright on the mud, its keel on the ground, mud squeezing out along it as it settles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { showsSource, sourceBeat } from "../../studio/source";
import { AlangBeach } from "../../three/daylight/alangbeach";
import { glowTexture } from "../../three/core";
import { AlangWorld, GAUGE, GAUGE_H, HeroShip, KEEL_STEM_X, LOW, RUN, TideGauge, heroPose, hullPoint , TideBoat } from "./beachset";
import { GaugeSign, HighWater, HullWash, MudSheen, SURGE, TideMarks, camRun, drift, levelAt, tideFor } from "./tideset";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { range?: string } };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** the camera behind the gauge on the mud, looking out to sea past it and down the ship's starboard side */
const GAUGE_VIEW = { pos: [GAUGE[0] - 5, GAUGE[1] + 13, GAUGE[2] - 34] as V3, look: [GAUGE[0] + 6, GAUGE[1] + 2, GAUGE[2] + 70] as V3, fov: 50 };
/** a medium on the starboard bow sitting on the mud */
const BOW_VIEW = { pos: [-60, 7.5, -34] as V3, look: [-12, 5.5, -92] as V3, fov: 42 };

const Ebb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const end = p.beat.frames;
  const fig = (p.beat.params as Params).fig?.range ?? "";
  const src = p.tl.sources && (showsSource(p) || sourceBeat(p.tl) < 0) ? p.tl.sources : null;
  const samandar = m.at("समंदर", Math.round(end * 0.04));
  const niche = Math.max(m.at("नीचे", Math.round(end * 0.3)), samandar + 8);
  const utarta = Math.max(m.at("उतरता", Math.round(end * 0.38)), niche + 4);
  const sukhi = Math.max(m.at("सूखी", Math.round(end * 0.6)), utarta + 10);
  const baitha = Math.max(m.at("बैठा", Math.round(end * 0.82)), sukhi + 8);

  // the ebb: easing off on "समंदर", falling fast through "नीचे" and "उतरता" (the hull uncovers), on out to the low tide
  const level = levelAt(f, [[0, SURGE], [samandar, SURGE - 0.12], [niche, 2.2], [utarta + 30, -1.8], [Math.max(end, utarta + 50), LOW + 0.25]]);
  const pose = heroPose(RUN.beached, level);
  // "बैठा": the last of the water squeezes out from under the keel as it takes the whole weight
  const settle = smooth(baitha - 2, baitha + 10, f);
  const squish = settle * (1 - smooth(baitha + 16, baitha + 50, f));

  const cam = camRun(f, [
    // high over the sea side, on the ship's line: the hero in the middle of the frame on the flooded beach, the water
    // draining off the flat round it
    { at: 0, pose: (ff) => drift({ pos: [-36, 96, 210], look: [0, 0, -50], fov: 42 }, [0.06, -0.06, -0.1], ff, 0) },
    // "नीचे": down behind the gauge post, looking out to sea past the ship
    { at: niche, glide: 30, pose: (ff) => drift(GAUGE_VIEW, [0.02, -0.02, 0.05], ff, niche) },
    // "बैठा": in to the bow sitting on the mud
    { at: baitha, glide: 28, pose: (ff) => drift(BOW_VIEW, [0.03, 0, -0.03], ff, baitha) },
  ], end, 0, g);

  // the gauge: the sign hangs on the post's land side, facing the camera behind it
  const hinge: V3 = [GAUGE[0] - 0.2, GAUGE[1] + GAUGE_H - 0.25, GAUGE[2] - 0.75];
  const yaw = Math.atan2(GAUGE_VIEW.pos[0] - GAUGE[0], GAUGE_VIEW.pos[2] - GAUGE[2]);
  const open = m.pop(niche + 2, 9, 120);
  const lit = 0.5 + 0.5 * smooth(niche - 4, niche + 18, f);

  return (
    <AlangWorld f={f} pose={cam}>
      <AlangBeach t={g} tide={tideFor(level)} />
      <HighWater level={level} t={g} />
      <TideMarks t={g} level={level} />
      <HullWash t={g} level={level} k={smooth(utarta + 40, utarta, f)} hulls={[{ x: 0, z0: pose.stem[2] + 4, z1: pose.stem[2] + 170, half: 16 }]} />
      <MudSheen level={level} wet={smooth(niche, utarta + 20, f) * (1 - smooth(sukhi + 6, sukhi + 40, f))} dry={smooth(sukhi + 4, sukhi + 40, f)} />
      <HeroShip pose={pose} />
      <KeelSquish pose={pose} k={squish} t={g} />
      <TideGauge t={g} lit={lit} query={1 - open} hit={niche} mark={Math.max(level, GAUGE[1] + 0.3)} />
      <GaugeSign hinge={hinge} yaw={yaw} open={open} fig={fig} src={src} glow={smooth(niche, niche + 8, f) * (1 - smooth(niche + 20, niche + 50, f))} />
      {/* Koli boats left on the flat between the plots: tilted on the mud at low water, lifted upright and rocking
          as the tide comes over them */}
      <TideBoat x={46} z={-38} level={level} t={g} yaw={1.45} seed="tb1" />
      <TideBoat x={54} z={8} level={level} t={g} yaw={1.7} seed="tb2" hull="#2f8a6a" />
      <TideBoat x={-46} z={-14} level={level} t={g} yaw={1.3} seed="tb3" hull="#b8442e" />
      {/* out on the flat past the gauge: boats sinking with the water and laid on their sides on the mud */}
      <TideBoat x={-52} z={26} level={level} t={g} yaw={1.2} seed="te1" hull="#2f8a6a" />
      <TideBoat x={-36} z={70} level={level} t={g} yaw={1.9} seed="te2" />
    </AlangWorld>
  );
};
export default Ebb;

/** mud and the last water squeezed out along both sides of the keel as the ship's weight comes onto it */
const KeelSquish: React.FC<{ pose: ReturnType<typeof heroPose>; k: number; t: number }> = ({ pose, k, t }) => {
  if (k < 0.02) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const x = KEEL_STEM_X - 6 - i * 9.5;
    for (const side of [-1, 1] as const) {
      const at = hullPoint(x, 0.6, side, pose, 0.8 + 3.5 * k);
      const s = 3 + 3 * k + Math.sin(t * 0.2 + i) * 0.4;
      out.push(
        <sprite key={`${i}${side}`} position={[at[0], at[1] + 0.3 + 0.6 * k, at[2]]} scale={[s * 1.6, s * 0.5, 1]}>
          <spriteMaterial map={glowTexture()} color={(i + (side > 0 ? 1 : 0)) % 2 ? "#6b5844" : "#8c7a62"} transparent depthWrite={false} opacity={0.65 * k} />
        </sprite>,
      );
    }
  }
  return <group>{out}</group>;
};
