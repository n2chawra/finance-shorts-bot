// Hook: "ठाणे की खाड़ी के नीचे, मशीन बुलेट ट्रेन की सुरंग खोद रही है,"
// Frame 0 is Crack's moment (story.json first_ten): close on the turning cutterhead's face where it meets the clay,
// work lights on the shield, creek water already spurting out of a split in the clay beside the rim and spraying the
// spokes, mud spilling off the face, and over the dark, still-whole shield behind the cutter a big '?' with one silver
// glint. "ठाणे": the spurt surges, then the cut to the hook's own shot: Thane creek in morning sun from high in front,
// fishing boats riding on the water, mangroves on the banks, a cast net flying out from a boat and going in with a
// splash; the creek still uncut in front. "खाड़ी": the front face opens from left to right down through the water, the
// silt, the clay and the rock, and the camera sinks a little. "मशीन": deep below in its bore the round machine lights
// up, its cutterhead starting to turn. "सुरंग": the camera comes down to medium on the machine and the tunnel's lamps
// come on one after another back along the ring-lined tunnel toward the shore. "खोद": clods of clay crumble off the
// face and spill down the cutterhead as it bites in; the camera drifts toward the face (Press opens there). From the
// medium on, the '?' and the silver glint stand over the shield behind the cutter.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import {
  AXIS, CK, Clods, CRACK_AT, CreekWorld, FACE_X, FaceCrack, GAP, GLINT_AT, NetThrow, QUERY_AT, SPURT_DIR, SPURT_FROM, Query, ShellGlint, Spurt, TunnelRun, VIEW, WorkLights, camPath, k01, kickAt, motion, spinAt,
} from "./creekset";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const thane = m.at("ठाणे", 2);
  const cut = Math.max(thane + 11, 16);
  const khadi = Math.max(m.at("खाड़ी", 20), cut + 3);
  const mashin = Math.max(m.at("मशीन", 38), khadi + 10);
  const surang = Math.max(m.at("सुरंग", 74), mashin + 12);
  const khod = Math.max(m.at("खोद", 92), surang + 8);

  if (f < cut) {
    // frame 0: the crack already spurting beside the turning cutter, close; the spurt surges on "ठाणे"
    const pose = camPath(f, [
      CK(0, VIEW.HOOK_CLOSE.pos, VIEW.HOOK_CLOSE.look, VIEW.HOOK_CLOSE.fov),
      CK(1, [FACE_X + 7.2, AXIS + 2.9, 9.2], [FACE_X - 0.2, AXIS + 0.8, 0.4], 38, cut + 6),
    ], 18, 0, cut);
    const surge = kickAt(f, thane, 12);
    return (
      <CreekWorld f={f} pose={pose} creek={{ seep: 0.75, boats: false, city: false, birds: false, lights: 1 }}
        machine={{ spin: spinAt(f + 400, 0.05), cut: 0, slurry: 0 }} focus={[FACE_X + 0.6, AXIS + 2.2, 1.5]} bokeh={3}>
        <WorkLights k={1} t={f} />
        <FaceCrack at={CRACK_AT} dir={0.55} len={6.5} k={1} wet={1} />
        <Spurt from={SPURT_FROM} dir={SPURT_DIR} k={0.8 + 0.2 * surge} t={f + 30} len={5.5 + 1.5 * surge} />
        {/* mud spilling between the spokes as they come round */}
        <Clods f={f + 60} hit={0} at={[FACE_X + 0.25, AXIS + 2.0, 0.2]} n={22} spread={90} floor={AXIS - 14} area={[0.6, 8]} size={0.26} depth={2.6} seed="hf" />
        <ShellGlint at={GLINT_AT} k={1} f={f} s={0.9} hit={thane} />
        <Query at={QUERY_AT} k={1} s={2.6 * (1 + 0.15 * surge)} t={f} hit={thane} />
      </CreekWorld>
    );
  }

  // the hook's own shot: the creek in morning sun, then opened down to the machine
  const pose = camPath(f, [
    CK(cut, VIEW.CREEK_WIDE.pos, VIEW.CREEK_WIDE.look, VIEW.CREEK_WIDE.fov),
    // "खाड़ी" .. "मशीन": the same wide sinks with the opening (a pan down, no size change)
    CK(khadi, [88, 14, 100], [24, AXIS * 0.64, -12], 44, Math.max(20, mashin - khadi)),
    // "सुरंग": one push to a three-quarter medium on the turning cutterhead, held while it digs
    CK(surang - 6, VIEW.HOOK_END.pos, VIEW.HOOK_END.look, VIEW.HOOK_END.fov, 38),
  ], 22, 0, end);
  const open = k01(f, khadi, 26);
  const lit = k01(f, mashin, 8);
  // the cutterhead starts to turn on "मशीन" and keeps turning
  const turn = f < mashin ? 0 : spinAt(f - mashin) * k01(f, mashin, 14);
  const bite = kickAt(f, khod, 16);
  return (
    <CreekWorld f={f} pose={pose} exposure={1.25} creek={{ cut: open, seep: 0.2 * k01(f, khod, 10), lights: k01(f, surang - 2, 26) }}
      machine={{ spin: turn + 0.3, cut: 0, slurry: 0, push: 0.2 + 0.05 * bite }}>
      <NetThrow f={f} hit={cut - 6} at={[29, 0, -38]} />
      <WorkLights k={lit * (0.85 + 0.15 * Math.sin(f * 0.9) * (1 - k01(f, mashin + 6, 6)))} t={f} />
      <TunnelRun f={f} at={surang} len={34} />
      {/* from the medium on, the shield behind the cutter is dark under the '?' with one silver glint (to Pump) */}
      <ShellGlint at={GLINT_AT} k={k01(f, surang + 8, 10)} f={f} s={0.8} />
      <Query at={QUERY_AT} k={k01(f, surang + 8, 10)} s={2.2} t={f} />
      {/* "खोद": clods break off the face and spill down the cutter */}
      <Clods f={f} hit={khod} at={[FACE_X + GAP * 0.5, AXIS + 1.5, 0.3]} n={20} spread={Math.max(16, end - khod)} floor={AXIS - 9} area={[0.7, 9]} size={0.42} depth={3.5} seed="hk" sink />
    </CreekWorld>
  );
};
export default Hook;
