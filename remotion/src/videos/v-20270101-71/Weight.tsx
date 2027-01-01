// Weight: "अंदर लटके {fact4} के वज़न से बंधी है, हर टावर में एक।"
// Matched on from Sheave's last view down the counterweight ropes inside the near column (the span still rising slowly).
// "अंदर": the camera drops down inside the column along the ropes. "लटके": wide through the cut-open face on the huge
// counterweight stack hanging in its guide rails; a painted plate on its front carries its weight (params.fig.cw).
// "वज़न": it bobs a little on its ropes as the camera swings round until the span's end shows outside through the
// lattice. "बंधी": medium on the rope sockets on its yoke, the ropes taut above. "हर": cut wide to the whole lift section
// in the strait, both towers with the span between them, pulling out; the towers turn glass-like and one counterweight
// shows in each.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { CamNow, camPath, joltAt, k01, KS, motion, PambanWorld, PT, Tag, useGlassTowers, useSetRef } from "./props";
import { Bridge, seaT, TowerSea } from "./shots";

type Params = { fig?: { cw?: string } };
/** the rise Sheave ended on, and this beat's own */
const LIFT0 = 0.055, RISE = 0.055;

/** Sheave's last view (the match) */
const START = { pos: [5.5, 37.2, 17.5] as V3, look: [-0.8, 32.2, 7.5] as V3, fov: 42 };
/** down the ropes inside the cut-open column, far enough out that the column reads whole */
const INSIDE = { pos: [6.5, 31, 20] as V3, look: [-1.8, 27, 7.5] as V3, fov: 44 };
const BLOCK = { pos: [7, 31, 25] as V3, look: [-1.5, 25, 7.5] as V3, fov: 44 };
const ROUND = { pos: [11, 30, 21] as V3, look: [0, 22.5, 7.2] as V3, fov: 44 };
/** both towers, the near one's glass column and its weight large, the far one behind it along the bridge */
const BOTH = { pos: [-96, 40, 52] as V3, look: [-2, 22, 0] as V3, fov: 44 };
const BACK = { pos: [-106, 44, 58] as V3, look: [-2, 21, 0] as V3, fov: 44 };

const Weight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const N = p.beat.frames;
  const t = seaT(p.beat.from, f, p.fps);
  const fig = (p.beat.params as Params).fig ?? {};
  const andar = m.at("अंदर", 1);
  const latke = Math.max(m.at("लटके", Math.round(N * 0.18)), andar + 12);
  const wazan = Math.max(m.at("वज़न", Math.round(N * 0.42)), latke + 12);
  const bandhi = Math.max(m.at("बंधी", Math.round(N * 0.58)), wazan + 10);
  const har = Math.max(m.at("हर", Math.round(N * 0.76)), bandhi + 10);
  // the slow rise carried on, and a small bob of the weight on its ropes from "वज़न"
  const u = f - wazan;
  const bob = u > 0 ? 0.004 * Math.sin(u * 0.24) * Math.exp(-u / 36) : 0;
  // "के": the stack jerks on its ropes as the span above takes up (a real kick of the counterweight, not a glint)
  const ke = Math.max(m.at("के", latke + 14), latke + 6);
  const lift = LIFT0 + RISE * Math.min(1, f / Math.max(1, N)) + bob + joltAt(f, ke, 0.006);

  // "हर टावर में एक": the towers turn glass-like so the counterweight in each shows
  const ref = useSetRef();
  useGlassTowers(ref, f >= har ? k01(f, har + 2, 12) : 0);

  const wide = f >= har;
  const cw = PT.counterweight(lift);
  const top = cw[1] + 3.6;
  const SOCKETS = { pos: [2.2, top + 2.0, 12.4] as V3, look: [-2.03, top - 0.2, 7.5] as V3, fov: 42 };
  const pose = wide
    ? camPath(f, [KS(har, BOTH.pos, BOTH.look, BOTH.fov), KS(har + 1, BACK.pos, BACK.look, BACK.fov, Math.max(20, N - har))], 22, 0, N)
    : camPath(f, [
      KS(0, START.pos, START.look, START.fov),
      KS(andar, INSIDE.pos, INSIDE.look, INSIDE.fov, Math.max(12, latke - andar)),
      KS(latke, BLOCK.pos, BLOCK.look, BLOCK.fov, 28),
      KS(wazan, ROUND.pos, ROUND.look, ROUND.fov, 32),
      KS(bandhi, SOCKETS.pos, SOCKETS.look, SOCKETS.fov, 20),
    ], 22, 0.03, har);
  // the painted plate on the stack's front face, riding with it
  const plate: V3 = [cw[0], cw[1] + 0.9, cw[2] + 1.12];
  // both sets stay mounted for the whole beat (only one shown), so the glass swap finds the bridge's towers in place
  return (
    <PambanWorld f={f} look={pose.look} shadowBox={wide ? 70 : 16}>
      <CamNow pose={pose} />
      <group visible={!wide}>
        <TowerSea lift={lift} t={t} lock={0} brake={1} cut>
          <Tag at={plate} w={1.8} text={fig.cw ?? ""} bg="#e0b12a" fg="#1b1d20" f={f} hit={latke + 4} />
        </TowerSea>
      </group>
      <group ref={ref} visible={wide}>
        <Bridge lift={lift} t={t} />
      </group>
    </PambanWorld>
  );
};
export default Weight;
