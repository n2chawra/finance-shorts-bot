// Raftaar: "इसलिए धरती घूमते ही, परछाईं एक ही रफ़्तार से सरकती है।"
// The whole instrument from the west: on "धरती" a model Earth appears above the chhatri on the wall's own line (its axis
// is the wall's edge carried on); "घूमते": it turns, and the sun runs across the sky (a time-lapse), the wall's shadow
// edge sweeping over the west scale; "परछाईं": the camera comes down to the scale, the edge sweeping toward us;
// "रफ़्तार": each hour line flashes gold as the edge reaches it, at one even beat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ShadeOverlay, Punch, bandPose, Cam, camAt, edgeAt, edgeTh, k01, motion, polar, SamratYantra, ScaleGlow, SpinGlobe, SY, World } from "./props";

const HA0 = -1.1;
const RATE = 0.0035;

const Raftaar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dharti = m.at("धरती", 19);
  const ghoom = m.at("घूमते", 28);
  const par = m.at("परछाईं", 51);
  const raft = m.at("रफ़्तार", 71);
  // an even rate once the Earth turns (integrated, eased in)
  const run = Math.max(0, f - ghoom);
  // fast while the Earth turns in the wide, slower once on the scale so the sweep is watched mark by mark
  const haAt = (g: number) => {
    const r1 = Math.max(0, Math.min(g, par) - ghoom), r2 = Math.max(0, g - par);
    return HA0 + 0.001 * g + RATE * (r1 - 6 * (1 - Math.exp(-r1 / 6))) + 0.0014 * r2;
  };
  const ha = haAt(f);
  const e = edgeTh(ha);
  const top = edgeAt(SY.H);
  const gAt: [number, number, number] = [top[0] + polar[0] * 7, top[1] + polar[1] * 7, top[2] + polar[2] * 7];
  void top;
  const pose = camAt(f, [
    { at: 0, pos: [-34, 21, 30], look: [-7, 9, -7], fov: 48 },
    { at: dharti, pos: [-35, 22, 31], look: [-5, 13, -12], fov: 52 },
    { ...bandPose(edgeTh(haAt(par + 34)), "long"), at: par, fov: 54 },
  ], 22);
  const wide = pose.pos[1] > 20;
  // hour lines (every 15 degrees of th) flash as the edge passes each
  const hours = [1, 2, 3, 4, 5].map((h) => (h * Math.PI) / 12);
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={wide ? 45 : 14}>
      <Cam pose={pose} />
      <Punch f={f} hit={ghoom} at={pose.look} amt={0.002}><SamratYantra /></Punch>
      <SpinGlobe at={gAt} axis={polar} r={3.6} turn={0.8 + 0.06 * run} k={k01(f, dharti - 4, 12) * (1 - k01(f, par + 4, 12))} />
      <ShadeOverlay edge={e} k={wide ? 1.4 : 0.9} />
      <ScaleGlow th={e} k={k01(f, ghoom, 8) * (wide ? 1 : 0.5)} w={wide ? 0.3 : 0.03} col="#ffe08a" />
      {hours.map((h, i) => {
        const since = e - h;
        const g = since > 0 ? Math.exp(-since / 0.05) : 0;
        return <ScaleGlow key={i} th={h} k={k01(f, raft - 10, 6) * g} w={0.12} col="#ffcf3a" />;
      })}
    </World>
  );
};
export default Raftaar;
