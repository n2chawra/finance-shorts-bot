// Clog: "काला तेल छन्नी में डालो, सब साथ छनकर निकलता है।"
// From the hook's wide tower the camera glides down to the crude line at the unit's west side, where a branch spout
// stands over a blue drum. "काला": black crude rushes up the x-rayed spout; "छन्नी": a giant kitchen sieve swings in
// under it; "डालो": the black stream lands in the sieve, which jolts; "छनकर": it all pours straight through the mesh
// in one black stream into the drum, the mesh left empty and the drum filling black: nothing was sorted. A ? rises.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CrudeColumn, Drum, FallStream, FlowLine, k01, motion, Plume, QuestionMark, Sieve, Spout, SPOUT_PTS, World } from "./props";

const SIEVE_Y = 4.3;
const RAIN: [number, number][] = Array.from({ length: 18 }, (_, i) => { const a = i * 2.39996, r = 0.12 + 0.42 * Math.sqrt((i + 0.5) / 18); return [Math.cos(a) * r, Math.sin(a) * r] as [number, number]; });

const Clog: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kala = m.at("काला", 11);
  const chh = m.at("छन्नी", 25);
  const dalo = m.at("डालो", 38);
  const chhan = m.at("छनकर", 62);
  const pose = camPath(f, [
    { at: 0, pos: [40, 27, 74], look: [8, 22, 4], fov: 46 },
    { at: 1, pos: [-24.5, 6.4, 10.5], look: [-12.5, 4.6, 2.2], fov: 46, glide: 22 },
    { at: chhan - 8, pos: [-23.0, 5.6, 9.2], look: [-13.0, 3.6, 2.6], fov: 44, glide: 26 },
  ], 22, 0.04, 101);
  const spout = k01(f, kala, 14);
  const pour = k01(f, dalo - 8, 8);
  const through = k01(f, dalo + 2, 10);
  return (
    <World f={f} look={pose.look} shadowBox={pose.pos[1] > 20 ? 60 : 20}>
      <CamNow pose={pose} />
      <CrudeColumn t={f + 733} cut={0} inside={false} flows={{ feed: 0.012 }} />
      <FlowLine run="feed" fluid="feed" t={f} k={0.32 * k01(f, kala - 6, 10)} id="feed-part" />
      <Spout k={1} />
      <FlowLine pts={SPOUT_PTS} r={0.3} fluid="feed" t={f} k={spout} id="spout" />
      <FallStream a={[-15, 6.15, 3.2]} yEnd={SIEVE_Y - 0.4} t={f} k={pour} fluid="feed" w={0.42} />
      <Punch f={f} hit={dalo} at={[-15, SIEVE_Y, 3.2]} amt={0.08}>
        <Sieve at={[-15, SIEVE_Y, 3.2]} k={k01(f, chh - 6, 14)} shake={k01(f, dalo, 4) * (1 - k01(f, dalo + 20, 20))} stain={0.7 * k01(f, dalo, 20)} f={f} />
      </Punch>
      {/* through the mesh: the black crude rains out of the bottom of the sieve in many threads, all the same black */}
      {RAIN.map(([dx, dz], i) => (
        <FallStream key={i} a={[-15 + dx, SIEVE_Y - 0.55 - Math.hypot(dx, dz) * -0.25, 3.2 + dz]} yEnd={1.5} t={f + i * 5} k={k01(f, dalo + 2 + i, 10)} fluid="feed" w={0.07} />
      ))}
      {/* the stream splashing where it lands in the bowl */}
      <Plume at={[-15, SIEVE_Y - 0.5, 3.2]} t={f + 3} k={pour} col="#16100b" n={7} rise={0.3} spread={0.45} size={0.2} rate={0.1} seed={2} opacity={0.95} />
      {/* the crude that landed in the bowl: a black pool in the mesh that never builds up */}
      <mesh position={[-15, SIEVE_Y - 0.62, 3.2]} rotation-x={-Math.PI / 2} scale={0.2 + 0.55 * pour}><circleGeometry args={[1, 32]} /><meshStandardMaterial color="#120c08" roughness={0.45} envMapIntensity={0.12} /></mesh>
      {/* black splashes where the threads hit the drum */}
      <Plume at={[-15, 1.0 + 0.6 * k01(f, dalo + 10, 60), 3.2]} t={f} k={k01(f, dalo + 6, 6)} col="#1a120c" n={6} rise={0.35} spread={0.35} size={0.22} rate={0.09} opacity={0.9} />
      <Drum at={[-15, 0, 3.2]} level={0.1 + 0.6 * k01(f, dalo + 10, 60)} f={f} />
      <QuestionMark at={[-13.6, 2.6, 5.0]} k={1} s={1.6 + 0.4 * k01(f, chhan, 10)} t={f} />
    </World>
  );
};
export default Clog;
