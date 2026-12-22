// Payoff: "Lock the mirror up, watch the screen, and the image sensor focuses itself, so nothing swings back. Same
// camera, same shutter: {fact2} a second. For a sports shooter, more chances at the winner breaking the tape. The part
// that let you see was holding it back."
// "Lock": the mirror swings up and stays, its spring held stretched. "screen" (close on the back): the back screen lights
// with the live picture. "image": a focus box from the image sensor appears on it; "focuses": it snaps tight on the
// runner. "swings": a ghost of the mirror swinging fades away beside the parked one. "camera": the shutter fires on its
// own, no mirror moving. "shutter" (medium on it): the curtains flick cycle after cycle. "second": the Live View rate
// lands over the camera. "sports": the runner sprints for the tape. "chances": a strip of shots slides out of the back.
// "winner" (close on the back): frame after frame stacks up; "breaking": the one with the chest on the tape lights.
// "part": the strip slides away. "holding" (close on the mirror): the parked mirror lights amber. "back": a ghost of it
// swinging plays slowly beside it while the shutter flicks fast.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, dslrPt, FigLabel3D, Focus, Label3D, SprintFrame, TECH } from "../../three/index";
import { A, camKeys, cycle, DslrStage, IllTag, k01 } from "./props";

type Params = { fig?: { live?: string } };

/** This beat's anchors: "shutterIn" seen from close to the back screen's side, so going from the screen to the shutter
 * and back is a short orbit, not a swing round the camera. */
const PA = { ...A, shutterIn: { look: dslrPt(2, -2, -8), dir: [-0.3, 0.2, 1] as [number, number, number], d: 9.5 } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const lock = m.at("lock", 10);
  const screen = m.at("screen", 63);
  const image = m.at("image", 89);
  const focuses = m.at("focuses", 106);
  const swings = m.at("swings", 141);
  const camera = m.at("camera", 167);
  const second = m.at("second", 211);
  const sports = m.at("sports", 237);
  const chances = m.at("chances", 263);
  const winner = m.at("winner", 290);
  const breaking = m.at("breaking", 298);
  const part = m.at("part", 333);
  const holding = m.at("holding", 385);
  const back = m.at("back", 403);
  const sh = cycle(f, camera, 9);
  const firing = f >= camera;
  const run = k01(f, sports, breaking - sports + 4, (x) => x);
  const focus = Math.min(0.6 * k01(f, image, 8) + 0.4 * k01(f, focuses, 6), 1);
  // the ghost of the old mirror: swings once and fades on "swings", plays slowly again from "back"
  const gSwing = f < holding ? (f >= swings && f < swings + 26 ? cycle(f, swings, 30).mirror : undefined) : f >= back ? cycle(f, back, 40).mirror : undefined;
  const N = 6;
  const out = k01(f, part, 14);
  return (
    <DslrStage f={f} hit={[lock, camera, breaking]} overlay={<IllTag />}
      cam={{
        mirror: k01(f, lock, 14), spring: 0.45 * k01(f, lock + 10, 8), first: firing ? sh.first : 0, second: firing ? sh.second : 0,
        expose: firing ? sh.expose : 0, sensorLit: firing ? 0.5 * sh.expose : 0, dpaf: k01(f, image, 8), back: 0.7,
        backMode: f < screen ? "off" : f < sports ? "live" : "sprint", run, backText: f >= screen && f < sports ? "LIVE VIEW" : "", focus: f < sports ? focus : 1, backGlow: k01(f, screen, 10),
        mirrorLit: k01(f, holding, 8), mirrorColor: TECH.amber, ghostMirror: gSwing, view: 0, topAsk: false, topBars: 0.3,
      }}>
      <Camera3D keys={camKeys(p, PA)} seed="v2222-payoff" />
      <Focus at={f < screen ? A.body!.look : f < m.at("shutter", 185) ? A.back!.look : f < winner ? PA.shutterIn.look : f < holding ? A.back!.look : A.mirror!.look} range={9} />
      {fig.live && <FigLabel3D fig={fig.live} caption="shots a second, mirror up" at={dslrPt(-10, 72, -30)} start={second} count={16} end={chances} px={100} color={TECH.lime} />}
      {/* the burst: frames slide out of the back screen one by one, the last one with the chest on the tape */}
      {f >= chances && Array.from({ length: N }, (_, i) => {
        const at = chances + i * Math.max(3, Math.round((breaking - chances) / (N - 1)));
        const k = k01(f, at, 8);
        if (k <= 0.01) return null;
        // a fanned deck above the back screen, facing the camera's three-quarter view; each frame rises out of the
        // screen on its own beat and settles, the newest in front; on "part" the deck drops back into the screen
        const rise = 1 - k01(f, at, 10, Easing.out(Easing.back(1.6)));
        const R = [0.68, 0, 0.73], Nn = [-0.69, 0.19, 0.65];
        const u = 24 + 3 * i - 40 * rise - 50 * out, r = -20 + 10 * i, n = 12 + 3 * i;
        const pos = dslrPt(-31 + R[0]! * r + Nn[0]! * n, -11 + u + Nn[1]! * n, -38 + R[2]! * r + Nn[2]! * n);
        return <SprintFrame key={i} run={i / (N - 1)} lit={i === N - 1 ? k01(f, breaking, 6) * (1 - out) : 0} w={0.95 * Math.min(1, 0.4 + k) * (1 - 0.9 * out)} position={pos} rotation-y={-0.82} rotation-z={0.04 * (i - 2.5)} />;
      })}
      <Label3D at={dslrPt(5, 16, 0)} offset={[0.6, 0.8, 0.4]} text="PARKED MIRROR" start={holding} px={54} color={TECH.amber} />
    </DslrStage>
  );
};
export default Payoff;
