// Crack: "एक दरार, और खाड़ी अंदर उतर आए, पर उसे रोके है हवा का बुलबुला।"
// Opens on Press's last framing (medium on the cutter and the wet face, the bead stopped short, the '?' over the
// shield). "दरार": the camera pushes close and a crack splits open through the wet clay beside the cutterhead's rim,
// branching as it runs. "खाड़ी": muddy creek water spurts out of it onto the turning spokes. "उतर": the camera pulls back
// to medium: the water pours down into the gap and floods the bore, rising round the machine and running back along
// the tunnel behind it. "रोके": the picture freezes mid-pour and runs backward (tape lines, a cool tint): the water drains back
// up into the crack and the crack closes. "बुलबुला": behind the cutter, over the whole dark shield, the silver glint
// flares under the '?' as the camera eases in (Wall opens on this framing, chamber.tsx VIEW.wallStart).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import {
  AXIS, BoreFlood, CK, CRACK_AT, CREEK, Clods, CreekWorld, FACE_X, FaceBulge, FaceCrack, GAP, GLINT_AT, QUERY_AT, Query, RewindVeil, SPURT_DIR, SPURT_FROM, ShellGlint, Spurt,
  VIEW, WorkLights, camPath, clamp01, k01, kickAt, lerp, motion, spinAt,
} from "./creekset";

const Crack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const darar = Math.max(m.at("दरार", 8), 3);
  const khadi = Math.max(m.at("खाड़ी", 26), darar + 8);
  const utar = Math.max(m.at("उतर", 46), khadi + 8);
  const bulbula = Math.max(m.at("बुलबुला", 112), utar + 36);
  // the story's clock e: runs from "दरार" to the flood's height, freezes on "रोके", then runs back to 0 before "बुलबुला"
  const roke = Math.min(Math.max(m.at("रोके", utar + Math.round((bulbula - utar) * 0.55)), utar + 12), bulbula - 14);
  const fillEnd = roke;
  const holdEnd = roke + 4;
  const backEnd = bulbula - 3;
  const eMax = fillEnd - darar;
  let e: number;
  if (f < fillEnd) e = f - darar;
  else if (f < holdEnd) e = eMax;
  else { const u = clamp01((f - holdEnd) / Math.max(1, backEnd - holdEnd)); e = lerp(eMax, 0, u * u); } // lingers full, then drains back
  const rewinding = f >= holdEnd && f < backEnd;
  const veil = f < fillEnd ? 0 : f < backEnd ? 1 : 1 - clamp01((f - backEnd) / 5);
  const crackK = e < 0 ? 0 : k01(e, 0, 12);
  const jet = e < 0 ? 0 : k01(e, khadi - darar, 6);
  const flood = e < 0 ? 0 : k01(e, utar - darar, fillEnd - utar);
  const level = lerp(AXIS - CREEK.Ri + 0.1, AXIS + 2.2, flood);
  const back = lerp(FACE_X + GAP - 1, FACE_X - 40, flood);
  // two size changes: held on the face while it cracks and spurts, out on "उतर" to the machine and the tunnel behind
  // it filling, back in to the medium on the cutter on "बुलबुला"
  const pose = camPath(f, [
    CK(0, VIEW.PRESS_END.pos, VIEW.PRESS_END.look, VIEW.PRESS_END.fov),
    CK(darar, [FACE_X + 5.5, AXIS + 3.6, 25], [FACE_X + 0.8, AXIS + 1.8, 0], 40, 24),
    CK(utar - 2, [FACE_X - 6, AXIS + 3, 62], [FACE_X - 12, AXIS - 0.5, -2], 40, 30),
    CK(bulbula - 6, VIEW.CRACK_END.pos, VIEW.CRACK_END.look, VIEW.CRACK_END.fov, Math.max(24, Math.min(32, end - bulbula + 6))),
  ], 22, 0, end);
  // the spokes keep turning (backward while the picture rewinds)
  const spin = spinAt(f < holdEnd ? f + 640 : f < backEnd ? fillEnd + 640 - (f - holdEnd) * 1.6 : fillEnd + 640 - (backEnd - holdEnd) * 1.6 + (f - backEnd));
  const glint = k01(f, bulbula, 8);
  return (
    <CreekWorld f={f} pose={pose} t={f + 280} creek={{ seep: 1, lights: 1 }} machine={{ spin, cut: 0, slurry: 0, push: 0.3 }}
      focus={f < utar ? [FACE_X + 1.2, AXIS + 3, 0.4] : null} bokeh={2.6} overlay={<RewindVeil k={veil * (rewinding ? 1 : 0.5)} t={f} />}>
      <WorkLights k={1} t={f} />
      <FaceBulge k={0.7 * (1 - 0.5 * crackK)} tunnelTo={FACE_X + GAP} depth={0.5} />
      <FaceCrack at={CRACK_AT} dir={0.55} len={9} k={crackK} wet={jet} />
      <Spurt from={SPURT_FROM} dir={SPURT_DIR} k={jet * (1 + 0.25 * kickAt(e, utar - darar, 14))} t={darar + 30 + e} len={6.5 + 3 * flood} r={0.62} color="#5d7480" />
      {/* the gush down the gap to the bore's floor, then the flood */}
      <Spurt from={[FACE_X + GAP * 0.5, AXIS + 2.4, 0.4]} dir={[-0.1, -1, 0.15]} k={jet * 0.8} t={darar + 50 + e} len={8} seed="gap" r={0.6} n={50} color="#5d7480" />
      <BoreFlood level={level} x0={back} x1={FACE_X + GAP - 0.02} k={clamp01(flood * 6)} t={darar + e} color="#2b6f93" />
      {/* bits of the face carried in by the water */}
      <Clods f={darar + e} hit={khadi} at={[FACE_X + GAP * 0.5, AXIS + 3, 0.3]} n={12} spread={30} floor={level} area={[0.6, 4]} size={0.3} depth={2.5} seed="cw" sink />
      {/* behind the cutter: the shield stays whole and dark; the glint flares under the '?' on "बुलबुला" */}
      <ShellGlint at={GLINT_AT} k={1} f={f} s={0.8 + 0.5 * glint} hit={bulbula} />
      <Query at={QUERY_AT} k={1} s={2.2 + 0.5 * glint} t={f} hit={bulbula} />
    </CreekWorld>
  );
};
export default Crack;
