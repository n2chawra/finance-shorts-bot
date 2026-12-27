// Climb: "पूरी लाइन पर {fact3} बार उल्टी, {fact4} बार गोल,"
// Cut to the whole mountain from high over the plains: New Jalpaiguri at the foot, the face climbing to the Ghum ridge,
// Darjeeling on its spur just beyond, the snow peaks across the valley. "पूरी": the line draws itself up the mountain
// from the plains, over the ridge at Ghum and on to Darjeeling, a glowing head leading it. "उल्टी": one after another
// the zig-zag reverses kink into it, each a Z with its two short headshunts, and the big lineside board on the left
// counts them up (the count from the script's figure). "गोल": the loops curl into the line one by one, each crossing
// over itself, the last beyond the ridge; the board on the right counts them; the camera eases up toward the ridge.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { camPath, K, smooth } from "./hillset";
import { Board, buildLine, CLIMB_A, CLIMB_B, countOf, fullLine, H, LineRibbon, Mountain, MountainWorld, sites } from "./mountain";
import type { V3 } from "../../three/daylight/stage";

type Fig = { zigzags?: string; loops?: string };
const ZB: V3 = [21, 0, 70];
const LB: V3 = [26, 0, 28];

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const nz = countOf(fig.zigzags), nl = countOf(fig.loops);
  const pu = m.at("पूरी", 9);
  const ul = Math.max(m.at("उल्टी", 59), pu + 30);
  const go = Math.max(m.at("गोल", 89), ul + 4 * nz + 6);

  const ss = useMemo(() => sites(nz, nl), [nz, nl]);
  let zi = 0, li = 0;
  const ks = ss.map((s) => (s.kind === "z" ? smooth(ul + 4 * zi, ul + 4 * zi++ + 6, f) : smooth(go + 3 * li, go + 3 * li++ + 6, f)));
  const q = ks.map((k) => Math.round(k * 25) / 25);
  const key = q.join(",");
  const line = useMemo(() => buildLine(ss, q), [ss, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const full = fullLine(nz, nl);
  const draw = smooth(pu, pu + 44, f);
  const zDone = ss.filter((s, i) => s.kind === "z" && ks[i]! > 0.999).length;
  const lDone = ss.filter((s, i) => s.kind === "loop" && ks[i]! > 0.999).length;

  const cam = camPath(f, [K(0, CLIMB_A), K(go, CLIMB_B, 24)], 20, 0, end);
  const face = (b: V3) => Math.atan2(cam.pos[0] - b[0], cam.pos[2] - b[2]);
  const zAt: V3 = [ZB[0], H(ZB[0], ZB[2]) - 0.3, ZB[2]], lAt: V3 = [LB[0], H(LB[0], LB[2]) - 0.3, LB[2]];
  return (
    <MountainWorld f={f} pose={cam} overlay={<SourceLine p={p} />}>
      <Mountain line={full} />
      <LineRibbon line={line} k={draw} w={1.8} />
      <Board at={zAt} yaw={face(zAt)} w={16} h={11} post={3} title="ज़िग-ज़ैग" text={countText(fig.zigzags ?? "", nz ? zDone / nz : 0)}
        k={smooth(ul - 6, ul + 2, f)} hit={f - (ul + 4 * Math.max(0, zDone - 1) + 6)} />
      <Board at={lAt} yaw={face(lAt)} w={16} h={11} post={3} title="लूप" text={countText(fig.loops ?? "", nl ? lDone / nl : 0)}
        k={smooth(go - 6, go + 2, f)} hit={f - (go + 3 * Math.max(0, lDone - 1) + 6)} />
    </MountainWorld>
  );
};
export default Climb;
