// Rise: "कि हर {fact2} मीटर आगे, पटरी एक मीटर चढ़ती है,"
// Grade's shot continues on the gradient post by the line. "आगे": the grade paints on the post's arm (params.fig.g),
// and a surveyor's yellow cord runs out level from the rail head beside the post, as far ahead as the figure says.
// "पटरी": close at the cord's end: a red-and-white staff rises from the level cord to the rail head, the rail a metre
// above it. "चढ़ती": back at the post, the leading engine climbs past it, every wagon behind it tilted up the slope.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { GhatSet, GhatTrain, GhatWorld, GradientBoard, POST_X, SurveyLevel, UPHILL, beatCam, countOf, gradeHead, gradeOf, k01, layout, riseAnchors } from "./ghatset";

type Fig = { g?: string };

const Rise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const run = countOf(fig.g, 37);
  const grade = gradeOf(fig.g);
  const ag = m.at("आगे", 33);
  const pt = Math.max(m.at("पटरी", 41), ag + 6);
  const ch = Math.max(m.at("चढ़ती", 65), pt + 10);
  const head = gradeHead(p, f);
  const vs = UPHILL.map((v, i) => (i === 0 && v.k === "loco" ? { ...v, smoke: 0.95 } : v));
  const at = layout(head, vs, 1);
  const anchors = riseAnchors(run);
  // "पटरी": pushed in on the post and the staff beside it, the cord level at the staff's top running up the line
  const pose = beatCam(p, ["post", "staff", "post"], anchors);
  return (
    <GhatWorld f={f} pose={pose} focus={f > pt - 4 && f < ch ? anchors.post.look : null}>
      <GhatSet t={t}>
        <GradientBoard at={[POST_X, 0, 2.6]} text={`1 in ${fig.g ?? ""}`} k={k01(f, ag - 4, 14)} hit={f - ag - 10} />
        <GhatTrain vs={vs} at={at} dir={1} travel={head} t={t} hit={ch} />
      </GhatSet>
      {/* the level cord is level in the world, not in the tilted line's frame */}
      <SurveyLevel x0={POST_X + 4} len={run} z={1.3} k={k01(f, ag - 2, 14)} up={k01(f, pt, 14)} grade={grade} />
    </GhatWorld>
  );
};
export default Rise;
