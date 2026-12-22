// Height: "{fact1} मीटर का ढेर, पर इसका सबसे अजीब बचाव इंजन पर है।"
// A stop on the line, the whole wagon in frame: as the figure is spoken the second box drops onto the first with a
// thud and the yellow staff in front of it climbs to the top of the stack, its board showing the figure; "ढेर": the
// stack's roof edge lights; "अजीब": the camera glides
// along the train toward the front; "बचाव": the engine's roof comes into view, its arm folded flat; "इंजन": close on
// the folded pantograph, twitching, under a big "?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { ContainerWagon, FreightEngine, HeightStaff, QuestionMark, wagonX } from "../../three/daylight/freight";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, FR, HIGH_WIRE, k01, STACK_TOP, World } from "./props";

type Params = { fig?: { double?: string } };
const HEAD = 30;

const Height: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dbl = (p.beat.params as Params).fig?.double ?? "";
  const dher = m.at("ढेर", 58);
  const ajeeb = m.at("अजीब", 97);
  const bachav = m.at("बचाव", 107);
  const engine = m.at("इंजन", 125);
  const wx = wagonX(HEAD, 0);
  const ex = HEAD - FR.engineLen / 2 - 5;
  // the second box comes down while the figure is spoken and lands before "मीटर"; "ढेर" lights the whole stack
  const land = 24;
  const drop = k01(f, 4, land - 4);
  const pose = camAt(f, [
    { at: 0, pos: [wx + 13, 4.6, 18], look: [wx + 0.5, 3.7, 0], fov: 50 },
    { at: ajeeb - 14, pos: [ex + 9, 7.2, 13], look: [ex + 1, 5.0, 0], fov: 48 },
    { at: engine - 8, pos: [ex + 3.6, 6.3, 5.4], look: [ex, 4.85, 0], fov: 44 },
  ], 30);
  const base = FR.lowDeck + FR.box.h;
  const staffH = base + FR.box.h * k01(f, 8, land - 6);
  const twitch = f > engine ? Math.max(0, Math.sin((f - engine) * 0.45)) * 0.07 : 0;
  return (
    <World f={f + 300} look={pose.look} wire={HIGH_WIRE} thick={0.06} every={45} overlay={<SourceLine p={p} />}>
      <Cam pose={pose} />
      <FreightEngine head={HEAD} wire={HIGH_WIRE} up={twitch} />
      <Punch f={f} hit={land} at={[wx, 1, 0]} amt={0.02}>
        <ContainerWagon x={wx} seed="cw0" drop={drop} topEdge={k01(f, dher, 6) * (1 - k01(f, ajeeb, 10))} />
      </Punch>
      <ContainerWagon x={wagonX(HEAD, 1)} seed="cw1" />
      <ContainerWagon x={wagonX(HEAD, 2)} seed="cw2" />
      <Punch f={f} hit={dher} at={[wx - 2.5, STACK_TOP, 3.4]} amt={0.05}>
        <HeightStaff x={wx - 2.5} z={3.4} h={staffH} poleH={STACK_TOP + 0.6} label="STACK" text={`${dbl} m`} k={k01(f, 0, 8)} board={k01(f, land - 2, 8)} />
      </Punch>
      <Punch f={f} hit={engine + 6} at={[ex, 6.0, 0.6]} amt={0.12}>
        <QuestionMark at={[ex, 6.0, 0.6]} k={k01(f, engine, 8)} s={1.0} t={f} />
      </Punch>
    </World>
  );
};
export default Height;
