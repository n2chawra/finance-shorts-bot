// Promise: "इसलिए पहले नदी को चकमा दिया गया, जो आज तक चल रहा है।"
// "इसलिए": up the empty gorge the full river rushes; a glowing outline of the future dam flickers across the V where it
// will stand; "नदी": the outline fades, the river runs on untouched; "चकमा": the camera rises to see both mountain
// banks, a ? landing on the left bank's rock; "आज": deep inside the left bank, under the ?, pulses of light run round
// through the rock, the river still rushing past outside.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BankGlow, BoreGlow, CamNow, camPath, DamHologram, Gorge, K, k01, motion, TehriScale, TehriWorld, Water } from "./props";
import { camFront, QFace, S, tp } from "./shots";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const isliye = m.at("इसलिए", 9);
  const nadi = m.at("नदी", 27);
  const chakma = m.at("चकमा", 38);
  const aaj = m.at("आज", 72);
  const pose = camPath(f, [
    K(0, [820, 380, 10], [-200, 90, 0], 50),
    K(chakma - 6, [1050, 820, 20], [-200, 10, 40], 52, 30),
    K(aaj - 10, [520, 520, -170], [-260, 10, 130], 50, 34),
  ], 22, 0, 117);
  const ghost = k01(f, isliye - 4, 12) * (1 - k01(f, nadi + 2, 12));
  const inside = k01(f, aaj - 6, 12);
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={40} sun={[6, 16, 30]} exposure={1.1}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge ghost={0.42 * inside} />
        <Water f={f} x0={-1700} x1={1700} level={6} flow={0.06} rapids={0.6} />
        <DamHologram k={ghost} f={f} />
        {/* something running round through the rock: a faint line of light inside the left bank, pulses travelling along it */}
        {[0, 1].map((i) => <BoreGlow key={`r${i}`} i={i} u={1} k={0.8 * inside} r={7} color="#ffd27a" />)}
        {Array.from({ length: 6 }, (_, j) => {
          const u = ((((f - aaj) * 0.014 + j / 6) % 1) + 1) % 1;
          return <BankGlow key={j} at={tp(j % 2, 0.02 + 0.96 * u)} k={inside * Math.sin(Math.PI * u)} f={f} r={30} hit={aaj + j * 2} />;
        })}
      </TehriScale>
      <QFace at={S([-120, 250, 190])} yaw={Math.PI / 2} k={k01(f, chakma - 2, 10)} s={14} t={f} />
      {/* the hook's ? held in frame until the bank's own ? lands */}
      {f < chakma + 8 && (() => { const q = camFront(pose, 2.2, 0.08, 0.42); return <QFace at={q.at} yaw={q.yaw} k={1 - k01(f, chakma - 2, 10)} s={0.5} t={f + 250} />; })()}
    </TehriWorld>
  );
};
export default Promise;
