// Sky (3D, portrait, high over the Atlantic off Cape Canaveral, June 2015): SpaceX's Falcon 9 climbing with the Dragon
// cargo capsule on top (`FalconNine`, three/disaster/Falcon.tsx). The rocket holds still in frame while the camera
// circles it slowly, air streaks and the cloud deck fall past to show the climb, and the stack buffets. Modes:
//   hook     medium on the whole upper stage and Dragon (nose under the plates, the stack off the bottom edge only), its
//            tank band already amber and pulsing, the mission clock counting; push close to the band on "blow", vapour
//            venting from it on "fast";
//   split    close on the band from the first word: red on "upper", vapour on "stage", the skin tears open into petals
//            on "burst" (flash, jolt, the stage top lifting, vapour and fragments pouring out), easing out to medium as
//            the cloud keeps growing; the clock lands on its figure, red;
//   breakup  from the torn stage: the tank bursts on "burst" (jolt, out to wide), its heart burns orange on "fireball",
//            the Dragon tumbles out on "Seconds", the first stage breaks on "rocket", everything apart on "apart";
//   loop     close on the rocket whole again, its band lighting faint amber on "part", pulling back to the hook's first
//            framing.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { AirStreaks, Camera3D, cue, DisasterStage, FalconNine, Focus, falconTankTop, type CamKey, type V3 } from "../../three/index";
import { CloudDeck, HighSky, SeaBelow } from "../../three/daylight/rocket";
import { AMBER, Chip, figOf, moments, Over, punch, RED, Readout } from "./ui";

type Params = { mode?: string };
const T = falconTankTop();
type View = { pos: V3; look: V3; fov: number };
/** a camera at `dist` from `look`, `az` degrees round from +z toward +x, `el` degrees up */
const orbitView = (look: V3, dist: number, az: number, el: number, fov: number): View => {
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return { pos: [look[0] + Math.sin(a) * Math.cos(e) * dist, look[1] + Math.sin(e) * dist, look[2] + Math.cos(a) * Math.cos(e) * dist], look, fov };
};
// medium: the upper stage whole, the Dragon on top and the interstage below (a rocket you can name);
// close: the tank's top band with the trunk and capsule above it; wide: the whole stack and the cloud
// (the nose sits just under the plates at the top, the stack running off the bottom edge only)
const MED = (az: number) => orbitView([0, 31.4, 0], 38.5, az, 2, 40);
const CLOSE = (az: number) => orbitView([0, 32.3, 0], 25, az, 3, 40);
const WIDE = (az: number) => orbitView([0.8, 22, 0], 62, az, 6, 44);
const k = (a: View, f: number, ease?: (x: number) => number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov, ...(ease ? { ease } : {}) });
const soft = Easing.inOut(Easing.sin);
const lin = (x: number) => x;
// the camera circles the rocket slowly the whole video (az in degrees), so the 3D reads and nothing sits still
const AZ0 = 30;

const Sky: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const az = (f: number) => AZ0 + 0.06 * f;   // slow orbit within the beat
  let keys: CamKey[];
  let hot = 0, vent = 0, burst = 0, free = 0, fire = 0, clockK = 0, clockRed = false, tear = 0, flash = 0;
  if (mode === "hook") {
    // the upper stage a second before it fails: whole, its tank band already amber; push in to the band on "blow"
    const fb = e("blow"), sec = e("fast");
    hot = 0.38 + 0.27 * cue(t, fb, 14) + 0.05 * Math.sin(t / 5);   // the band pulses: already heating
    vent = 0.95 * cue(t, sec, 10);
    clockK = 0.78 + 0.19 * cue(t, 0, end, lin);
    keys = [k(MED(az(0)), 0), k(MED(az(fb - 4)), Math.max(1, fb - 4), lin), k(CLOSE(az(fb + 24)), fb + 24, soft), k(CLOSE(az(end + 10)), end + 10, lin)];
  } else if (mode === "split") {
    // close on the band from the first word: red on "upper", vapour on "stage", the skin tears open on "burst" and keeps pouring
    const u = e("upper"), s = e("stage"), b = e("burst");
    hot = 0.65 + 0.35 * cue(t, Math.min(u, 2), 10);
    vent = cue(t, s, 8);
    tear = 0.3 * cue(t, b, 10) + 0.7 * cue(t, b + 10, Math.max(10, end - b - 10), lin);
    flash = 0.5 * punch(t, b);
    clockK = Math.min(1, 0.97 + 0.03 * cue(t, b, 14));
    clockRed = t >= b + 14;
    const a0 = az(0) + 0.06 * 118;   // carry the orbit on from the hook
    keys = [k(CLOSE(a0), 0), k(CLOSE(a0 + 0.06 * (b - 6)), Math.max(1, b - 6), lin), k(MED(a0 + 0.06 * (b + 56)), b + 56, soft), k(MED(a0 + 0.06 * (end + 10)), end + 10, lin)];
  } else if (mode === "breakup") {
    // from the torn stage: the whole tank bursts on "burst", its heart burns on "fireball", the Dragon flies out on
    // "Seconds", the first stage breaks on "rocket", everything apart and falling on "apart"
    const tk = e("tank"), b = e("burst"), fb = e("fireball"), sc = e("Seconds"), r = e("rocket"), a = e("apart");
    tear = 1;
    hot = 0.85 + 0.15 * cue(t, Math.min(tk, 2), 8);
    burst = 0.36 * cue(t, b, 16, Easing.out(Easing.cubic)) + 0.14 * cue(t, b + 16, Math.max(10, end - b - 16), lin) + 0.25 * cue(t, r, 20, lin) + 0.25 * cue(t, a, 30, lin);   // the cloud keeps billowing
    fire = cue(t, fb, 12) * (1 - 0.7 * cue(t, a, 30));
    flash = 0.45 * punch(t, b);
    free = 3 * cue(t, sc, 26) + 0.04 * Math.max(0, t - sc);
    const a0 = AZ0 + 0.06 * 270;
    keys = [k(MED(a0), 0), k(MED(a0 + 0.06 * (b - 2)), Math.max(1, b - 2), lin), k(WIDE(a0 + 0.06 * (b + 26)), b + 26, soft), k(WIDE(a0 + 0.06 * (end + 10)), end + 10, lin)];
  } else {
    // the rocket whole again: close on its band lighting faint amber on "part", pulling back to the hook's first framing
    const pt = e("part"), r = e("rocket");
    hot = 0.38 * cue(t, pt, 12);
    const back = Math.min(end - 2, r + 28);
    keys = [k(CLOSE(AZ0 - 0.06 * back), 0), k(CLOSE(AZ0 - 0.06 * (back - r + 4)), Math.max(1, r - 4), lin), k(MED(AZ0), back, soft), k(MED(AZ0), end + 10)];
  }
  // the stack shakes: a steady buffet in the climb, a jolt on the burst (every key moves together, so the path holds)
  const jolt = mode === "hook" ? 0.05 + 0.12 * punch(t, e("blow")) : mode === "split" ? 0.03 + 0.4 * punch(t, e("burst")) : mode === "breakup" ? 0.45 * punch(t, e("burst")) : 0.03;
  const jx = jolt * Math.sin(t * 1.9) * Math.sin(t * 3.3 + 1), jy = jolt * Math.sin(t * 2.3 + 2) * Math.sin(t * 1.4);
  keys = keys.map((c) => ({ ...c, pos: [c.pos[0] + jx, c.pos[1] + jy, c.pos[2]] as V3, look: [c.look[0] + jx, c.look[1] + jy, c.look[2]] as V3 }));
  const fall = t * 0.1; // the cloud deck and the sea slide down past the climbing rocket
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.45} shadowBox={14} light={1.0}
      backdrop={{ top: "#0d2a5a", bottom: "#7fb0de" }} fog={{ color: "#a9c8e6", near: 60, far: 260 }} vignette={0.45} bloom={0.7}
      overlay={
        <Over t={t} flash={flash}>
          <Chip t={t} at={-60} text="JUNE 2015 · CAPE CANAVERAL" top={300} size={44} />
          {mode === "hook" && <Chip t={t} at={e("SpaceX")} text="SPACEX CARGO RUN" top={380} size={54} color={AMBER} border={AMBER} />}
          {(mode === "hook" || mode === "split") && (
            <Readout x={70} y={mode === "hook" ? 480 : 390} label="MISSION CLOCK · SEC" k={1} value={countText(figOf(p, "clock"), clockK)}
              color={clockRed ? RED : AMBER} t={t} hit={mode === "split" ? e("burst") + 14 : e("rocket")} />
          )}
          {mode === "breakup" && <Chip t={t} at={e("burst")} text="UPPER STAGE · BURST" top={380} size={50} color={RED} border={RED} />}
          {mode === "breakup" && <Chip t={t} at={e("Seconds")} text="DRAGON · FLYING FREE" top={470} size={46} color={AMBER} border={AMBER} />}
          {mode === "loop" && <Chip t={t} at={e("part")} text="ONE INDUSTRIAL-GRADE PART" top={380} size={46} color={AMBER} border={AMBER} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={T} range={14} />
      <HighSky dark={0.35} />
      <directionalLight position={[20, 40, 24]} intensity={2.2} color="#fff4e2" castShadow />
      <ambientLight intensity={0.7} color="#bcd2ee" />
      <group position={[0, Math.sin(t / 37) * 0.05, 0]} rotation-z={0.04}>
        <FalconNine f={t} hot={hot} vent={vent} burst={burst} dragonFree={free} tear={tear} fire={fire} />
        <AirStreaks f={t} k={1 - Math.min(1, burst * 3)} at={[0, 30, 0]} size={[18, 40, 16]} seed="crs7air" />
      </group>
      <group position={[0, -fall, 0]}>
        <CloudDeck y={-22} f={t} n={60} spread={200} />
      </group>
      <SeaBelow y={-120} scroll={t * 0.0015} />
    </DisasterStage>
  );
};
export default Sky;
