// Split: "दोनों धाराएँ, मंदिर को छोड़कर, आसपास के घर बहा ले गईं।"
// The same night valley, opening on the hook's last view of the parting point. "धाराएँ": the camera lifts over the
// spray and swings round behind it, looking down the valley: the two brown streams race past both sides of the temple,
// the '?' still over the parting point. "छोड़कर": it glides down beside the temple: the stone temple stands in its dry
// pocket between the streams, not a slab moving. "घर": the streams hit the rows of houses on both sides; the first walls
// tip and break up. "बहा": pulling back high over the town, row after row of houses is ripped away, roofs and planks
// swirling downstream, the temple alone in the middle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, DebrisFront, flashAt, floodAt, floodFrontZ, FlowArrows, kedarGround, k01, KedarWorld, Lightning, motion, Query, SprayVeil } from "./props";
import { frontFor, KedarSet, KW, SHILA_SPLIT, sweep, sweptAt, waterY, WIDE } from "./shots";
import { HOUSES, Spray } from "./props";
import type { V3 } from "../../three/daylight/stage";

const PART_AT: V3 = [0, 4, -30];
/** the two streams past the temple's sides into the lanes (valley metres), on the water */
const STREAM: [number, number][] = [[0, -52], [14, -38], [26, -14], [30, 12], [32, 42], [38, 80], [46, 130], [56, 180]];
const stream = (side: number, f: number, flood: { front: number; split: typeof SHILA_SPLIT; level: number }): V3[] =>
  STREAM.map(([x, z]) => [side * x, waterY(side * x, z, f, flood) + 0.6, z] as V3);

const Split: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const dhara = m.at("धाराएँ", 10);
  const chhod = Math.max(m.at("छोड़कर", 40), dhara + 12);
  const ghar = Math.max(m.at("घर", 69), chhod + 12);
  const baha = Math.max(m.at("बहा", 79), ghar + 6);
  const front = frontFor(250) + (frontFor(700) - frontFor(250)) * k01(f, 0, end);
  const fl = { front, split: SHILA_SPLIT, level: 6 };
  const pose = camPath(f, [
    KW(0, [26, 66, -118], [0, 0, 18], 44),
    // behind and over the parting point, looking down the valley: both streams past the temple
    KW(dhara - 2, [14, 74, -104], [0, 0, 40], 46, 30),
    // down beside the temple: it stands between the streams
    KW(chhod, [46, 24, -8], [0, 7, 6], 42, 24),
    // pan to the houses on the west side as the stream hits them
    KW(ghar - 2, [64, 34, 6], [36, 4, 66], 44, 14),
    // high over the town: the houses going, the temple alone
    KW(baha + 2, [110, 110, 150], [0, 0, 40], 46, Math.max(24, end - baha)),
  ], 22, 0.02, end);
  const camM: V3 = [pose.pos[0] / WIDE, pose.pos[1] / WIDE, pose.pos[2] / WIDE];
  const dist = Math.hypot(camM[0] - PART_AT[0], camM[1] - PART_AT[1], camM[2] - PART_AT[2]);
  const bolts = [chhod + 6, end - 14];
  return (
    <KedarWorld f={f} look={pose.look} night={1} s={WIDE} flash={flashAt(f, bolts)} shadowBox={pose.pos[1] > 12 ? 24 : 10}>
      <CamNow pose={pose} />
      <KedarSet f={f + 170} s={WIDE} night={1} rain={0.85} flood={{ ...fl, debris: 1, boulders: 1 }} gone={sweep(SHILA_SPLIT, ghar - 6, baha + 24)(f)}>
        {/* "धाराएँ": the two streams racing past both sides of the temple, then on into the houses on "बहा" */}
        <FlowArrows f={f} path={stream(-1, f + 170, fl)} k={1} n={10} s={9} speed={0.012} hit={baha} lift={1.5} />
        <FlowArrows f={f + 17} path={stream(1, f + 170, fl)} k={1} n={10} s={9} speed={0.012} hit={baha} lift={1.5} />
        {/* "घर" .. "बहा": brown water bursts up the walls of each house as the stream takes it */}
        {sweptAt(SHILA_SPLIT, ghar - 6, baha + 24).filter((h) => HOUSES[h.i]!.z < 140 && Math.abs(HOUSES[h.i]!.x) < 90).slice(0, 26).map((h) => {
          const H = HOUSES[h.i]!;
          return <Spray key={h.i} f={f} at={[H.x, waterY(H.x, H.z, f + 170, fl) + 1, H.z]} hit={Math.round(h.at)} s={0.9} len={30} color="#5e4f40" />;
        })}
        {/* the flood's front: a churning lip of mud and foam rolling down the valley (not the flat water's sheer edge) */}
        <DebrisFront f={f} x0={-170} x1={170} zAt={(x) => floodFrontZ(fl.front, x)} groundAt={kedarGround} topAt={(x) => floodAt(x, floodFrontZ(fl.front, x) - 10, { t: f + 170, front: fl.front, split: fl.split, level: fl.level }).y} h={3} rocks={8} seed="plit" />
        <SprayVeil t={f + 129} at={PART_AT} k={1} s={12} hit={dhara + 129} />
        <Query at={[PART_AT[0], PART_AT[1] + 26 + 0.04 * dist, PART_AT[2]]} k={1} s={0.16 * dist} t={f + 129} />
        <Lightning f={f} hits={bolts} at={[240, 1050, -1300]} len={720} width={7} seed="split" />
      </KedarSet>
    </KedarWorld>
  );
};
export default Split;
