// Payoff: "Drop, flatten, flash: that squash gets about {fact5} times the light from each drop, {fact3} times a second."
// Inside the cut-open vessel at the crossing point (medium, from the front). "Drop": a drop falls into place. "flatten":
// the red pre-pulse flattens it. "flash": the main pulse turns it into a blazing plasma. "squash" (medium on a pair):
// side by side, a round drop hit only once gives a small dim flash and a flattened one hit twice a far brighter one,
// over and over, the gain figure writing on over the bright one. "light": the bright flash swells and lights the
// collector. "second" (wide, the whole vessel): the flashes blur into a flicker and the counter beside the vessel spins
// up to the figure.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D, TECH, type V3, type WordCam } from "../../three/index";
import { LASER_PATH, LaserPulse, TinDrop } from "../../three/EuvSource";
import { A, addV, camKeys, DROP, IllTag, k01, onLine, SourceStage } from "./props";

type Params = { fig?: { rate?: string; gain?: string } };

const PERIOD = 36;
const GAP = 0.12;

/** One side of the comparison: a drop at `x`, shot once (`twice` false: straight to the main pulse) or twice. */
const Shot: React.FC<{ x: number; c: number; f: number; twice: boolean; swell: number }> = ({ x, c, f, twice, swell }) => {
  const at: V3 = [x, 0, 0];
  const from = addV(LASER_PATH.from, [x, 0, 0]);
  const pre = twice ? (c < 2 ? 0 : k01(c, 2, 5) + k01(c, 9, 8)) : 0;
  const main = c < 12 ? 0 : k01(c, 12, 5) + k01(c, 20, 10);
  const shape = twice ? 0.95 * k01(c, 6, 8) : 0;
  // shot once: the round drop only puffs into a faint, short glow (it skips past the bright ball, 2.4 -> gone); shot twice:
  // the pancake blazes into a full ball and holds it
  const burst = c < 17 ? shape : twice ? 1 + k01(c, 17, 10, Easing.out(Easing.cubic)) + k01(c, 28, 8) : 2.35 + 0.65 * k01(c, 17, 10);
  const size = twice ? DROP * (c >= 17 ? 1.15 * swell : 1.05) : DROP * (c >= 17 ? 0.55 : 1.05);
  const enter = k01(c, 0, 4);
  return (
    <group>
      {burst < 2.99 && (
        <group position={at} scale={Math.max(0.001, enter)}>
          <TinDrop state={burst} size={size} f={f} seed={twice ? "v2621-two" : "v2621-one"} light={twice} />
        </group>
      )}
      {pre > 0.005 && <LaserPulse from={from} to={at} k={pre} power={0} f={f} />}
      {/* no impact flare: the kit's flare is the same on both sides and hid the difference the line is about */}
      {main > 0.005 && <LaserPulse from={from} to={at} k={main} power={1} flare={false} f={f} />}
    </group>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const drop = m.at("drop", 10);
  const flatten = m.at("flatten", 24);
  const flash = m.at("flash", 36);
  const squash = m.at("squash", 65);
  const light = m.at("light", 115);
  const second = m.at("second", 185);
  const each = m.at("each", 150);
  // the pair stays whole in one medium shot (no push in on "light": the flashes are what grows), then the whole vessel
  const anchors = { ...A, compare: { ...A.compare!, look: [0, 0.02, 0] as V3, dir: [0.1, 0.12, 1] as V3, d: 1.15 } };
  const cams: WordCam[] = [{ sec: 0, size: "close", on: "drop" }, { at: "squash", size: "medium", on: "compare" }, { at: "second", size: "wide", on: "counter" }];
  // 1: one drop through both shots
  const d = Math.min(0, -0.26 + 0.018 * (f - drop));
  const at = onLine(d);
  const pre = f < flatten - 6 ? 0 : k01(f, flatten - 6, 6) + k01(f, flatten + 6, 14);
  const main = f < flash - 5 ? 0 : k01(f, flash - 5, 5) + k01(f, flash + 10, 14);
  const state = 0.95 * k01(f, flatten, 10) + 1.05 * k01(f, flash, 14, Easing.out(Easing.cubic)) + (f >= flash ? k01(f, flash + 18, 12) * 0.99 : 0);
  // 2: the pair, again and again; 3: the flicker
  // the pair fires every PERIOD frames from "squash"; on "each" a fresh pair starts at once
  const again = m.at("again", 150);
  // from the second "drop" the pair fires faster and faster (the cycle clock runs ever quicker)
  const tc = f < again ? f : again + (f - again) * (1 + (f - again) / 20);
  const c = f < each ? (f - squash) % PERIOD : (tc - each) % PERIOD;
  const swell = 1 + 0.25 * k01(f, light, 14);
  const flicker = 1.45 + 0.5 * Math.abs(Math.sin(f * 1.35)) * Math.abs(Math.sin(f * 0.53 + 0.7));
  const lit = f < squash ? 0.2 + 0.6 * k01(f, flash, 8) * (1 - k01(f, flash + 20, 14)) : f < second ? 0.3 + 0.5 * (c >= 17 && c < 30 ? 1 : 0) * k01(f, light, 10) + 0.2 : 0.75 + 0.25 * Math.abs(Math.sin(f * 1.35));
  return (
    <SourceStage f={f} stream={{ clear: 0.34 }} bloom={0.7} hit={[flatten, flash, squash, second]} vessel={{ mirrorLit: lit }}
      overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, anchors, cams)} seed="v2621-payoff" drift={0.005} />
      <Focus at={f < second ? [0, 0, 0] : A.counter!.look} range={f < second ? 0.8 : 4} />
      {f < squash && f >= drop && state < 2.99 && <TinDrop state={state} size={DROP} at={at} face={0.5} f={f} seed="v2621-pay" />}
      {f < squash && pre > 0.005 && <LaserPulse from={LASER_PATH.from} to={at} k={pre} power={0} f={f} />}
      {f < squash && main > 0.005 && <LaserPulse from={LASER_PATH.from} to={at} k={main} power={1} f={f} />}
      {f >= squash && f < second && (
        <group>
          <Shot x={-GAP} c={c} f={f} twice={false} swell={1} />
          <Shot x={GAP} c={c} f={f} twice swell={swell} />
        </group>
      )}
      {f >= second && <TinDrop state={flicker} size={DROP * 0.9} f={f} seed="v2621-flick" />}
      <Label3D at={[-GAP, 0.05, 0]} offset={[-0.02, 0.1, 0.1]} text="SHOT ONCE" start={squash + 4} end={second} px={52} color="#ff8a8a" align="center" />
      <Label3D at={[GAP, 0.05, 0]} offset={[0.02, 0.1, 0.1]} text="SHOT TWICE" start={squash + 10} end={second} px={52} color={TECH.cyan} align="center" />
      {fig.gain && <FigLabel3D fig={fig.gain} caption="times the light" at={[GAP * 0.5, 0.25, 0.05]} start={squash + 22} count={12} end={each} px={104} color={TECH.amber} />}
      {fig.rate && <FigLabel3D fig={fig.rate} caption="times a second" at={[0, 0.25, 0.05]} start={each} count={Math.max(14, second - each)} px={104} color={TECH.amber} />}
    </SourceStage>
  );
};
export default Payoff;
