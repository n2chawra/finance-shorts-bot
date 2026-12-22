// Raaz: "ये परछाईं इतनी तेज़ क्यों भागती है? जवाब सबसे अजीब है।"
// Standing on the scale looking up the band to the great wall: on "परछाईं" the straight edge slides toward us; "तेज़"
// it speeds up, the marks it uncovers streaking gold behind it; "क्यों": a big ? rises over the wall's sloping edge;
// "जवाब": the camera cranes back and up to the whole wall towering over the courtyard; "अजीब": the ? settles on its top.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ShadeOverlay, Punch, ScaleGlow, Cam, camAt, edgeAt, edgeTh, EdgeTicks, FaceQ, k01, motion, Person, SamratYantra, scaleAt, SY, World } from "./props";

const HA0 = -1.05;

const Raaz: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const par = m.at("परछाईं", 14);
  const tez = m.at("तेज़", 30);
  const kyon = m.at("क्यों", 37);
  const jawab = m.at("जवाब", 62);
  const ajeeb = m.at("अजीब", 78);
  // slow, then fast from "तेज़" (integrated so the edge never jumps)
  const fast = Math.max(0, f - tez);
  const ha = HA0 + 0.0012 * f + 0.0045 * (fast - 8 * (1 - Math.exp(-fast / 8)));
  const e = edgeTh(ha);
  const top = edgeAt(SY.H);
  const pose = camAt(f, [
    { at: 0, pos: scaleAt(-1, 0.6, SY.R - 2.4, -2.0), look: scaleAt(-1, 0.36, SY.R, 0.2), fov: 52 },
    { at: tez, pos: scaleAt(-1, 0.66, SY.R - 2.6, -2.1), look: scaleAt(-1, 0.46, SY.R, 0.2), fov: 52 },
    { at: jawab, pos: [30, 30, 50], look: [-3, 11, -8], fov: 42 },
  ], 22);
  const qAt = (k: number): [number, number, number] => [top[0] - 4 + 3 * k, top[1] - 4 + 9 * k, top[2] + 10 - 7 * k];
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={pose.pos[1] > 14 ? 40 : 14} contrast={0.1}>
      <Cam pose={pose} />
      <Punch f={f} hit={ajeeb} at={pose.look} amt={0.002}><SamratYantra glowEdge={k01(f, jawab, 12) * 0.5} /></Punch>
      <ShadeOverlay edge={edgeTh(ha)} k={0.9} />
      <EdgeTicks edge={e} k={k01(f, tez - 4, 6)} span={0.06} col="#ffe7a0" />
      {[1, 2, 3, 4, 5, 6].map((i) => <ScaleGlow key={i} th={e - i * 0.008} k={k01(f, tez, 6) * (1 - k01(f, jawab, 10)) * (1 - i / 7) * 0.8} w={0.06} col="#fff0b0" />)}
      <FaceQ at={scaleAt(-1, e - 0.03, SY.R - 1.2, 0.2)} k={k01(f, kyon, 8) * (1 - k01(f, jawab, 10))} s={0.9} t={f} />
      <FaceQ at={qAt(k01(f, ajeeb, 14))} k={k01(f, kyon, 10)} s={8 + 2.5 * k01(f, ajeeb, 12)} t={f} />
      <Person feet={[5, 0.1, 22]} yaw={0.7} hands={[[4.8, 0.95, 22.2], [5.2, 0.95, 22.1]]} shirt="#7a3f8f" lean={-0.15} look={[0, 18, -10]} />
    </World>
  );
};
export default Raaz;
