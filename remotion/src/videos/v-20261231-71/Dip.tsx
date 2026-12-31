// Dip: "हर कदम पर ये ज़रा धँसती है, पर नदी हर कदम का जवाब देती है।"
// From the hook's last view at the deck edge near the far end. "कदम": more pilgrims press onto the last spans and the
// whole deck edge drops toward the water (the load climbing all through the line, the end span jolting). "धँसती": close
// on one drum's downstream end: the brown water creeps up its black side toward the saddles, the gap to the plates
// narrowing. "नदी": the river slaps up against the drum's end and swirls round it. "जवाब": back to medium: the deck stops
// dropping and holds, bobbing, while the crowd keeps coming on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, KP, motion, PUL, SangamWorld, WaterBurst } from "./props";
import { EDGE_MED, Sangam, storyT, type View } from "./shots";

/** the last row's near drum's downstream end, where the waterline is watched */
const TAIL: [number, number, number] = [PUL.pontoonX[PUL.pontoonX.length - 1]!, 0, PUL.pontoon.length / 2];
const CLOSE: View = { pos: [47.4, 1.25, 8.0], look: [48.45, 0.25, 4.7], fov: 42 };
const CLOSE2: View = { pos: [47.9, 1.15, 7.7], look: [48.6, 0.15, 4.8], fov: 42 };
const HOLD: View = { pos: [51.5, 2.9, 11.2], look: [47.0, 0.4, 3.6], fov: 44 };

const Dip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const kadam = m.at("कदम", 17);
  const dhansti = Math.max(m.at("धँसती", 49), kadam + 10);
  const nadi = Math.max(m.at("नदी", 73), dhansti + 10);
  const jawab = Math.max(m.at("जवाब", 105), nadi + 10);
  const pose = camPath(f, [
    KP(0, EDGE_MED.pos, EDGE_MED.look, EDGE_MED.fov),
    KP(Math.max(2, kadam - 4), CLOSE.pos, CLOSE.look, CLOSE.fov, Math.max(16, dhansti - kadam - 2)),
    KP(nadi, CLOSE2.pos, CLOSE2.look, CLOSE2.fov, 20),
    KP(jawab, HOLD.pos, HOLD.look, HOLD.fov, 26),
  ], 22, 0.02, p.beat.frames);
  // the load climbs from the first step to the answer, then holds with a damped bob
  const climb = 0.36 + 0.64 * k01(f, dhansti - 6, Math.max(16, nadi - dhansti + 8));
  // "जवाब": the river pushes back, the deck comes up a little and bobs there
  const back = 0.28 * k01(f, jawab - 2, 10);
  const bob = f > jawab ? 0.07 * Math.exp(-(f - jawab) / 14) * Math.sin((f - jawab) * 0.34) : 0;
  const load = Math.max(0, Math.min(1, climb - back + bob));
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={8}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="river" load={load} hit={kadam} f={f}>
        {/* "नदी": the river slaps up against the drum's end and runs off it */}
        <WaterBurst at={[TAIL[0], 0.02, TAIL[2] + 0.15]} t={(f - nadi) / p.fps} size={0.7} dir={[0, 1, 0.45]} seed={7} count={320} murk={0.8} mist={0.3} />
        <WaterBurst at={[TAIL[0] - 0.5, 0.02, TAIL[2] + 0.05]} t={(f - nadi - 5) / p.fps} size={0.5} dir={[-0.3, 1, 0.4]} seed={8} count={220} murk={0.8} mist={0.2} />
      </Sangam>
    </SangamWorld>
  );
};
export default Dip;
