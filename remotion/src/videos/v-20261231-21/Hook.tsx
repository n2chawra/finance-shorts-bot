// Hook: "Bagger Two-Eighty-Eight digs a hillside without ever stopping to lift a scoop."
// Frame 0 (to the end of "Bagger", the flash-forward from Tip): close on the top of the turning bucket wheel as a full
// bucket tips its soil out, the soil pouring into the chute and under the boom's casing. Then a hard cut (white flash)
// to the whole machine standing in the terraced pit at dawn, its wheel biting into the wall; the name writes on by its
// board. "digs": the bucket at the bottom-front bites, soil kicking up. "hillside": the camera moves to the wheel and the
// terraced wall. "stopping": bucket after bucket lights amber as it passes the face, never a pause. "scoop": close on
// one full bucket rising, a "?" on the casing where its soil will go (it stays until Tip opens the casing).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { Bagger, baggerPoint, bucketPos, SoilBurst } from "../../three/Bagger";
import { anc, Ask, BITE_AT, bucketAt, camKeys, CASING_ASK, Flash, HOOK_W0, k01, MineStage, OMEGA, pulse, sinceBucket, W } from "./props";

/** The hook's centre (metres): the wheel's side. */
export const HOOK_C: V3 = [62, 10, 0];
export const HOOK_A: Record<string, CamAnchor> = {
  tip: anc([73, 18.5, 2.6], HOOK_C, [-0.35, 0.75, -0.7], 7.5),
  machine: anc([26, 24, 0], HOOK_C, [0.55, 0.2, 1], 16),
  wheel: anc([80, 12, 4.6], HOOK_C, [-0.3, 0.12, 1], 9),
  bucket: anc([82, 15, 4.6], HOOK_C, [-0.3, 0.15, 1], 8),
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bagger = m.at("bagger", 2);
  const cutF = Math.max(bagger + 9, 12);
  const digs = m.at("digs", 24);
  const hillside = m.at("hillside", 40);
  const stopping = m.at("stopping", 70);
  const scoop = m.at("scoop", 110);
  const cams = camKeys(p, HOOK_A).map((k) => (k.cut && k.f === bagger ? { ...k, f: cutF } : k));
  const wheel = HOOK_W0 + f * OMEGA;
  const flash = 0.7 * pulse(f, cutF, 4);
  // "stopping": the bucket passing the face lights, one after another; "scoop": one full bucket rising
  const front = bucketAt(0, wheel);
  const rising = bucketAt(0.6, HOOK_W0 + scoop * OMEGA);
  const lit = f >= scoop ? rising : f >= stopping ? front : -1;
  const litK = f >= scoop ? k01(f, scoop, 8) : k01(f, stopping, 8);
  const since = sinceBucket(f, HOOK_W0);
  const name = W(baggerPoint("board"), HOOK_C);
  const focus = f < cutF ? W([73, 18.5, 2.6], HOOK_C) : f < hillside + 10 ? W([30, 18, 0], HOOK_C) : f < scoop ? W([82, 10, 4.6], HOOK_C) : W(bucketPos(rising, wheel), HOOK_C);
  return (
    <MineStage f={f} c={HOOK_C} shadow={f < cutF ? 4 : 10} overlay={<Flash k={flash} />}
      world={<>
        <Camera3D keys={cams} seed="v3121-hook" drift={0.004} />
        <Focus at={focus} range={f < cutF ? 0.8 : f < hillside + 10 ? 12 : 3} />
        <Label3D at={name} offset={[0.6, 1.2, 0.4]} text="BAGGER" sub="bucket-wheel excavator" start={cutF + 3} end={hillside + 4} px={64} color={TECH.white} dot={0.04} />
        <Ask at={CASING_ASK(HOOK_C)} start={scoop + 2} px={120} />
      </>}>
      <Bagger hit={[digs, scoop]} f={f} wheel={wheel} t={f} stream={1} streamSize={0.9} streamN={60} travel={f * 0.17} teeth={0.8 * Math.max(pulse(f, digs, 9), pulse(f, stopping, 12))} lit={lit} litK={litK} wheelLit={0.55 * pulse(f, stopping, 16)} />
      {f >= digs && <SoilBurst at={BITE_AT} t={since} n={22} size={0.55} dir={[-0.6, 1.2, 0.3]} seed={3} />}
      {f >= digs && <SoilBurst at={BITE_AT} t={f - digs} n={34} size={0.7} dir={[-0.8, 1.6, 0.4]} seed={9} />}
    </MineStage>
  );
};
export default Hook;
