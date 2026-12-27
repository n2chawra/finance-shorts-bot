// Payoff: "नीचे {fact2}, ऊपर {fact1} तक, सीधा चढ़े बिना।"
// The same mountain, the line finished. From the climb's wide the camera comes down to New Jalpaiguri on the plains.
// "नीचे": the little train, a glow over its engine, sets off past the big altitude board at the foot (the plains height
// from the script); the camera rides with it up the face, high and from the plains side, never into the towns, the
// stretch it has run lighting up gold behind it through every reverse and round the loops. "ऊपर": it climbs the last
// zig-zags below the ridge; "तक": it pulls into Ghum, the station's big altitude board beside it (the Ghum height from
// the script). "सीधा": the camera lifts back to the whole mountain and a red straight line shoots up the face from the
// plains to Ghum, the way it never goes; "बिना": the red line pulls back down and is gone while the gold line, every Z
// and loop, glows from the plains to the ridge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Chevrons, easeIO, smooth } from "./hillset";
import {
  Beacon, Board, CLIMB_B, countOf, engineOnLine, fullLine, H, LineRibbon, LineTrain, lineAt, Mountain, MountainWorld, qFor, straightLine,
  TRAIN_LEN, trainOnLine,
} from "./mountain";
import type { V3 } from "../../three/daylight/stage";
import type { Pose } from "./hillset";

type Fig = { from?: string; to?: string; zigzags?: string; loops?: string };

const FACE: Pose = { pos: [-3, 104, 206], look: [-1, 20, 38], fov: 40 };
const WIDE_END: Pose = { pos: [2, 150, 196], look: [3, 28, 8], fov: 40 };
const mixPose = (p: Pose, q: Pose, t: number): Pose => {
  const m = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  return { pos: m(p.pos, q.pos), look: m(p.look, q.look), fov: p.fov + (q.fov - p.fov) * t };
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  // the line's reverses and loops: the climb beat's figures, read from the script's own beats
  const climb = p.tl.beats.find((b) => b.id === "climb");
  const cf = ((climb?.params as { fig?: Fig } | undefined)?.fig ?? {}) as Fig;
  const line = fullLine(countOf(cf.zigzags), countOf(cf.loops));

  const tr = m.at("नीचे", 4);
  const up = Math.max(m.at("ऊपर", 40), tr + 24);
  const tk = Math.max(m.at("तक", 94), up + 30);
  const si = Math.max(m.at("सीधा", 110), tk + 8);
  const cd = Math.max(m.at("चढ़े", 118), si + 6);
  const bi = Math.max(m.at("बिना", 125), cd + 4);

  // the train: sets off just after "नीचे", eases into Ghum on "तक"
  const q0 = qFor(line, TRAIN_LEN + 0.6);
  const qG = qFor(line, line.ghum + 0.75);
  const go = tr + 6, arrive = tk;
  const qAt = (ff: number) => (ff < go ? q0 : q0 + (qG - q0) * easeIO((ff - go) / Math.max(1, arrive - go)));
  const q = qAt(f);
  const running = f > go && f < arrive;

  // the face held steady while the gold run climbs it (the train's glow at its head), then down to Ghum on "तक",
  // then back out to the whole mountain on "सीधा"
  const ghumAt = lineAt(line, line.ghum);
  const GHUM: Pose = { pos: [ghumAt[0] + 4, ghumAt[1] + 16, ghumAt[2] + 26], look: [ghumAt[0] + 5, ghumAt[1] + 1.5, ghumAt[2] + 1], fov: 38 };
  let cam: Pose;
  if (f < tk - 16) cam = mixPose(CLIMB_B, FACE, easeIO((f - tr - 10) / 34));
  else if (f < si) cam = mixPose(mixPose(CLIMB_B, FACE, easeIO((tk - 16 - tr - 10) / 34)), GHUM, easeIO((f - (tk - 16)) / 18));
  else cam = mixPose(GHUM, WIDE_END, easeIO((f - si) / 22));
  const camD = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]);
  const ribW = Math.min(1.8, Math.max(0.55, camD / 110));

  // the stretch run, lit gold behind the train
  const lead = Math.max(0, Math.min(line.ghum + 1, trainOnLine(line, q).lead));
  // "बिना": the whole gold line flares from the plains to the ridge
  const flare = smooth(bi, bi + 10, f);
  const lit = 0.9 + 0.9 * flare * (0.75 + 0.25 * Math.sin((f - bi) * 0.25));

  // the straight what-if on "सीधा", pulled back down on "बिना"
  const st = straightLine(line);
  const sk = smooth(si + 2, cd + 2, f) * (1 - smooth(bi, bi + 7, f));

  // the boards: big, beside the line, facing the camera
  const side = (d: number, dx: number, dz: number): V3 => { const a = lineAt(line, d); const x = a[0] + dx, z = a[2] + dz; return [x, H(x, z) - 0.2, z]; };
  const nb = side(16, 12, 0), gb = side(line.ghum, 6, 5);
  const face = (b: V3) => Math.atan2(cam.pos[0] - b[0], cam.pos[2] - b[2]);
  return (
    <MountainWorld f={f} pose={cam}>
      <Mountain line={line} />
      <LineRibbon line={line} w={ribW} />
      <LineRibbon line={line} upTo={lead} color="#ffc94a" lit={lit} core={false} w={ribW * 0.95} dy={-0.03} />
      {sk > 0.08 && <LineRibbon line={st} k={sk} color="#ff4a3a" lit={0.5} core={false} w={ribW * 1.1} dy={0.05} />}
      {/* white arrows run up the line ahead of the train, through every reverse and loop */}
      <Chevrons path={(u) => lineAt(line, Math.min(line.ghum + 1, lead + 0.4 + u))} len={Math.max(0, Math.min(24, line.ghum + 1 - lead - 0.4))} k={smooth(go - 4, go + 4, f) * (1 - smooth(tk - 8, tk, f))} t={f} scale={2.6} gap={4.5} speed={0.3} lift={0.4} id="po" />
      <LineTrain line={line} q={q} t={f} work={running ? 1 : 0.25} />
      <Beacon at={engineOnLine(line, q)} t={f} k={1 - smooth(si, si + 16, f)} s={Math.min(camD / 8, 9)} />
      <Board at={nb} yaw={face(nb)} w={15} h={10} post={3} title="न्यू जलपाईगुड़ी" text={fig.from ?? ""} k={smooth(tr - 2, tr + 8, f) * (1 - smooth(tk - 16, tk - 6, f))} hit={f - (tr + 8)} />
      <Board at={gb} yaw={face(gb)} w={6} h={4} post={1.4} title="घूम" text={fig.to ?? ""} k={smooth(tk - 10, tk, f)} hit={f - tk} />
    </MountainWorld>
  );
};

export default Payoff;
