// Grade: "{fact3} का ये घाट, कहीं-कहीं इतना खड़ा है,"
// Cut to the ghat: the broad-gauge line on its ledge, a wet monsoon cliff above it, the forested slope falling to the
// valley; the uphill train crawling up the line toward a white gradient post. On the ghat's length the yellow board on
// the post paints its figure (params.fig.len). "घाट": the camera comes in to the post by the line, its arm board still
// blank (the grade paints on in Rise). "खड़ा": behind it the leading engine leans into the steepest pitch, its exhaust
// thickening as it labours, a jolt running back through the wagons.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { GhatSet, GhatTrain, GhatWorld, GradientBoard, POST_X, UPHILL, beatCam, gradeHead, gw, k01, layout } from "./ghatset";

type Fig = { len?: string };

const Grade: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const sp = m.at("speech", 9);
  const gh = Math.max(m.at("घाट", 41), sp + 10);
  const kd = Math.max(m.at("खड़ा", 65), gh + 8);
  const head = gradeHead(p, f);
  // "खड़ा": the leading engine labours on the steepest pitch, exhaust thickening
  // the wheels strain on the steepest pitch: a touch of slip, sand and sparks at the rail
  const vs = UPHILL.map((v, i) => (i === 0 && v.k === "loco" ? { ...v, smoke: 0.6 + 0.4 * k01(f, kd, 10), slip: 0.45 * k01(f, kd - 4, 8) } : v));
  const at = layout(head, vs, 1);
  const anchors = {
    // the ghat board big in the foreground, the line climbing away behind it along the cliff, the train labouring up
    line: { look: gw([POST_X + 1, 2.3, 2.4]), dir: [-0.7, 0.26, 0.66] as [number, number, number], d: 6.5 },
    // "घाट": back across the valley: the whole climbing train on its ledge under the streaming cliff, labouring up
    post: { look: gw([gradeHead(p, gh) - 14, 4.5, 0]), dir: [-0.5, 0.26, 1] as [number, number, number], d: 40 },
  };
  // "खड़ा": pushed in on the leading engine's wheels straining on the steepest pitch, sand and sparks at the rail
  const lead = { look: gw([gradeHead(p, kd) - 6, 1.4, 0.4]), dir: [-0.45, 0.2, 1] as [number, number, number], d: 9 };
  const pose = beatCam(p, ["line", "post"], { ...anchors, lead }, [{ at: "खड़ा", size: "close", on: "lead" }]);
  return (
    <GhatWorld f={f} pose={pose} overlay={<SourceLine p={p} />} focus={f > gh ? anchors.post.look : null}>
      <GhatSet t={t}>
        <GradientBoard at={[POST_X, 0, 2.6]} text="" sub={fig.len ?? ""} k={0} k2={k01(f, sp + 4, 14)} hit={f - sp - 18} />
        <GhatTrain vs={vs} at={at} dir={1} travel={head} t={t} hit={kd} />
      </GhatSet>
    </GhatWorld>
  );
};
export default Grade;
