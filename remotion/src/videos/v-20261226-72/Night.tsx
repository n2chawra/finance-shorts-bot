// Night: "जून {fact2} की उस रात, ऊपर से मलबा और पत्थर उतरे,"
// A cut further up the valley, by the footpath above the town, before the water has reached it: dark, raining, the
// path's green board in front. "जून": the board swings up on its posts, its lamp catching the month and the year (from
// params.fig). "रात": lightning lights the whole slope above: the dark valley floor, the moraine, the peaks. "मलबा": the
// debris flow's brown front of mud, logs and gravel rolls down and spills over the path, swallowing the board's feet.
// "पत्थर": close on a boulder bigger than a house tumbling end over end in the mud. "उतरे": the camera turns down the
// valley with it: the boulders bounce on toward the lit windows of the town far below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, DebrisFront, flashAt, floodAt, floodFrontZ, floorBase, k01, kedarGround, KedarWorld, Lightning, motion, PathBoard } from "./props";
import { frontFor, KedarSet, KW, Tumbler, WIDE } from "./shots";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { year?: string } };

const at = (x: number, h: number, z: number): V3 => [x, floorBase(z) + h, z];
const Z0 = -600, Z1 = -500;
const BOARD: V3 = [72, 0, -527];
/** the debris front's place down the valley at frame f */
const frontZ = (f: number, end: number) => Z0 + (Z1 - Z0) * (f / Math.max(1, end));

const Night: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const fig = (p.beat.params as Params).fig ?? {};
  const june = m.at("जून", 9);
  const raat = Math.max(m.at("रात", 57), june + 20);
  const malba = Math.max(m.at("मलबा", 81), raat + 10);
  const patthar = Math.max(m.at("पत्थर", 97), malba + 8);
  const utre = Math.max(m.at("उतरे", 105), patthar + 4);
  const v = (Z1 - Z0) / Math.max(1, end);
  const flood = { front: frontFor(frontZ(f, end)), split: null, level: 2.6, debris: 1, boulders: 1 };
  // the big boulder leads the front (a debris flow's snout is its biggest rocks), rolling over the dry ground ahead of it
  const bigZ0 = Z0 + 5;
  const bigAt = (ff: number): V3 => [52 + 0.02 * ff, floorBase(bigZ0 + v * ff) + 4, bigZ0 + v * ff];
  const pose = camPath(f, [
    // close by the path's board in the rain: it swings up on "जून", its lamp on the month and the year
    KW(0, at(84, 5, -512), at(72, 3, -528), 44),
    KW(june + 4, at(80, 4.2, -516), at(72, 2.6, -527.5), 42, 18),
    // "रात" .. "मलबा": one pull back and up the slope: the lightning shows the debris front coming over the path
    KW(raat - 2, at(112, 58, -472), at(62, 0, -560), 46, Math.max(20, malba - raat + 12)),
  ], 22, 0.02, end);
  // "पत्थर" .. "उतरे": the camera picks up the house-sized boulder and rides beside it down the valley toward the town
  const now = bigAt(f);
  const ride = { pos: [now[0] + 22, now[1] + 9, now[2] + 34] as V3, look: [now[0] - 3, now[1] + 1, now[2] - 16] as V3 };
  const tr = (() => { const u = Math.min(1, Math.max(0, (f - patthar + 4) / 16)); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; })();
  const K = WIDE;
  pose.pos = [pose.pos[0] + (ride.pos[0] * K - pose.pos[0]) * tr, pose.pos[1] + (ride.pos[1] * K - pose.pos[1]) * tr, pose.pos[2] + (ride.pos[2] * K - pose.pos[2]) * tr];
  pose.look = [pose.look[0] + (ride.look[0] * K - pose.look[0]) * tr, pose.look[1] + (ride.look[1] * K - pose.look[1]) * tr, pose.look[2] + (ride.look[2] * K - pose.look[2]) * tr];
  const bolts = [raat, raat + 7];
  const swing = k01(f, june - 2, 10);
  return (
    <KedarWorld f={f} look={pose.look} night={1} s={WIDE} flash={flashAt(f, bolts)} shadowBox={8}>
      <CamNow pose={pose} />
      <KedarSet f={f + 420} s={WIDE} night={1} rain={0.9} flood={flood} rainAt={[70, floorBase(-480) + 30, -480]} rainBox={[160, 70, 160]} lake={0.1}>
        <PathBoard at={[BOARD[0], floorBase(BOARD[2]) - 0.1, BOARD[2]]} label="जून" text={fig.year ?? ""} k={swing} f={f} hit={malba + 4} yaw={0.9} w={3.2} h0={1.3} lamp={0.75} wet={1} />
        {/* the front itself: a churning roll of brown mud and foam with rocks tumbling in its lip, over the flat water's edge */}
        <DebrisFront f={f} x0={-10} x1={160} zAt={(x) => floodFrontZ(flood.front, x)} groundAt={kedarGround} topAt={(x) => floodAt(x, floodFrontZ(flood.front, x) - 8, { t: f + 420, front: flood.front, split: null, level: flood.level }).y} h={2.4} rocks={4} seed="nf" />
        {/* the debris flow's rocks: the house-sized one and its company */}
        <Tumbler f={f} seed="n-big" size={9} x0={52} z0={bigZ0} v={v} drift={0.02} flood={flood} sink={0.3} />
        <Tumbler f={f} seed="n2" size={3.4} x0={30} z0={Z0 - 26} v={v} drift={0.03} flood={flood} />
        <Tumbler f={f} seed="n3" size={2.2} x0={84} z0={Z0 - 9} v={v} drift={-0.02} flood={flood} />
        <Tumbler f={f} seed="n4" size={5.0} x0={10} z0={Z0 - 34} v={v} flood={flood} />
        <Tumbler f={f} seed="n5" size={1.6} x0={64} z0={Z0 - 40} v={v} flood={flood} />
        <Lightning f={f} hits={bolts} at={[-60, 1150, -1300]} len={800} width={8} seed="night" />
      </KedarSet>
    </KedarWorld>
  );
};
export default Night;
