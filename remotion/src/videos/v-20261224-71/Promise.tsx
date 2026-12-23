// Promise: "किनारा {fact2} मीटर बाहर है, और इसे थामने वाली चीज़ अजीब जगह छिपी है।"
// The same slice, still in the what-if: "किनारा": the edge snaps back up level, the bays round it back in a blink, and
// a steel tag drops onto the inner edge with the overhang on it (from params.fig); "मीटर": a yellow measuring tape runs
// from the tip back over the roof to the outer ring; "थामने": the camera slides under the roof from the top rows out
// toward the tip: no pillar, nothing in the air under it; "अजीब": pulling out wide from the pitch, the ? in the empty
// air under the tip grows big: whatever holds it stays hidden.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, KS, Measure, MoteraWorld, motion, Tag } from "./props";
import { QAt, S, SEC_AIR, SectorSet } from "./shots";
import { innerNode } from "./props";

type Params = { fig?: { edge?: string } };

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const kinara = m.at("किनारा", 4);
  const meter = m.at("मीटर", 24);
  const thamne = m.at("थामने", 66);
  const ajeeb = m.at("अजीब", 92);
  // the snap back: a spring with one overshoot
  const u = Math.max(0, f - (kinara - 2));
  const ten = f < kinara - 2 ? 0 : Math.min(1.08, 1 - Math.exp(-u / 4) * Math.cos(u * 0.42));
  const back = f >= kinara + 2;
  // "थामने": the edge dips toward the seats, the ? under it, and on "अजीब" it is held back up level: something holds it
  const dip = k01(f, thamne - 4, 14) * (1 - k01(f, ajeeb - 2, 16));
  const tension = Math.min(1, Math.max(0, ten)) * (1 - 0.5 * dip);
  const node = innerNode(tension);
  const blink = f >= kinara && f < kinara + 8 ? Math.sin(((f - kinara) / 8) * Math.PI) : 0;
  // picks up where the fall ended (over the field, looking up at the edge); every key stays over the field or under
  // the roof, never above the skin (seen from above it reads as haze) and never inside the bowl's stands
  const pose = camPath(f, [
    KS(0, [56, 22, 20], [28, 25, 0], 45),
    KS(kinara, [55, 20, 15], [30, 33, 0], 42, 16),
    KS(meter, [60, 13, 26], [17, 30, 0], 52, 26),
    // the bay's side view again for the dip, so the edge visibly sinks toward the seats and is held
    KS(thamne - 8, [56, 22, 20], [28, 25, 0], 45, 22),
    KS(ajeeb, [90, 26, 40], [22, 25, 0], 46, 26),
  ], 22, 0.03, p.beat.frames);
  const tagAt = S([node[0] + 0.6, node[1] - 1.8, 0.4]);
  return (
    <MoteraWorld f={f} look={pose.look} near clear exposure={1.2 + 1.2 * blink}>
      <CamNow pose={pose} />
      <SectorSet f={f} n={back ? 3 : 0} tension={tension} membrane={0.85} lean={dip} highlight={dip > 0.01 ? "inner" : null} glow={dip}>
        <Measure a={[node[0] - 1.2, node[1] - 3.6, 0]} b={[1.8, 32.2, 0]} k={k01(f, meter - 2, 22)} r={0.24} stop={3.5} f={f} hit={meter + 20} />
      </SectorSet>
      <Tag at={tagAt} w={1.5} ry={Math.atan2(pose.pos[0] - tagAt[0], pose.pos[2] - tagAt[2])} text={`${fig.edge ?? ""} मीटर`} bg="#c4561a" f={f} hit={kinara + 4} out={ajeeb + 10} />
      <QAt at={S(SEC_AIR)} cam={pose.pos} k={1} s={1.3 + 1.9 * k01(f, ajeeb - 2, 14)} t={f} hit={ajeeb + 12} />
    </MoteraWorld>
  );
};
export default Promise;
