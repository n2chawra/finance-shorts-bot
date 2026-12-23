// Legs: "पर ये भारी छल्ला टिका किस पर? स्टैंड पर नहीं, अपने अलग V खंभों पर।"
// Outside the bowl on the podium behind the top tier, people walking past, looking up at the roof's back edge: "भारी":
// the outer ring overhead lights orange; "स्टैंड": the camera pans to the concrete stand beside it, which lights in its
// turn, and a line of light marks the gap between the stand and the ring's supports; "V": close at their feet, the
// ring standing on steel V-shaped columns of its own, lit, people small beside their pinned bases.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, KS, k01, LightLine, MoteraWorld, motion, SEC } from "./props";
import { Person } from "../../three/daylight/models";
import { SectorSet } from "./shots";

const WALKERS = [
  { x: -5, z: 6, shirt: "#1e4fa3", v: 0.02 },
  { x: -7, z: -3, shirt: "#e8e2d2", v: -0.018 },
  { x: -4.2, z: 2.2, shirt: "#c4561a", v: 0.012 },
  { x: -8.5, z: 9, shirt: "#2f7a4a", v: -0.024 },
];

const Legs: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bhari = m.at("भारी", 22);
  const stand = m.at("स्टैंड", 76);
  const vee = m.at("V", 118);
  const pose = camPath(f, [
    KS(0, [-38, 9, 28], [0, 30, 0], 52),
    KS(bhari, [-30, 7, 20], [0, 35, -2], 48, 22),
    KS(stand, [-26, 30, 20], [5, 22, 0], 50, 24),
    KS(vee, [-33, 3, 9], [-2, 15, 0], 54, 24),
  ], 22, 0.03, p.beat.frames);
  const part = f >= vee - 2 ? "columns" : f >= stand - 2 ? "stands" : "outer";
  const glow = f >= vee - 2 ? k01(f, vee - 2, 8) : f >= stand - 2 ? k01(f, stand - 2, 8) : 0.6 + 0.4 * k01(f, bhari - 2, 8);
  return (
    <MoteraWorld f={f} look={pose.look} near clear>
      <CamNow pose={pose} />
      <SectorSet f={f} n={2} membrane={f >= stand - 2 && f < vee - 2 ? 0.4 : 0.85} highlight={part} glow={glow}>
        <LightLine a={[SEC.standX - 1.2, 3, 6]} b={[SEC.standX - 1.2, SEC.standY + 2, 6]} k={k01(f, stand + 2, 10) * (1 - k01(f, vee + 10, 10))} r={0.5} color="#9fe3ff" f={f} hit={stand + 10} />
        <LightLine a={[SEC.standX - 1.2, 3, -6]} b={[SEC.standX - 1.2, SEC.standY + 2, -6]} k={k01(f, stand + 2, 10) * (1 - k01(f, vee + 10, 10))} r={0.5} color="#9fe3ff" f={f} hit={stand + 10} />
        {WALKERS.map((w, i) => {
          const z = w.z + w.v * f * 30 * 0.4;
          const sw = Math.sin(f * 0.25 + i) * 0.18;
          return <Person key={i} feet={[w.x, 0, z]} yaw={w.v > 0 ? -Math.PI / 2 : Math.PI / 2} hands={[[w.x + sw, 0.85, z - 0.25], [w.x - sw, 0.85, z + 0.25]]} shirt={w.shirt} lean={0.05} />;
        })}
      </SectorSet>
    </MoteraWorld>
  );
};
export default Legs;
