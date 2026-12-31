// Ring: "Its wheel keeps rolling into the earth, each bucket biting as it sweeps the bottom,"
// The hook's wheel, side-on, never cut away from. "wheel": the wheel turns on, its buckets' steel teeth flashing as they
// pass the face. "rolling": the camera eases back to the whole wheel towering over a worker in a hard hat at its foot,
// who turns to look up. "earth": the lowest bucket bites the wall, earth crumbling into it. "bucket" (event `buckets`):
// the bucket at the face lights amber. "biting": close on its teeth tearing through the soil. "sweeps": the lit bucket
// sweeps up out of the cut, full. "bottom": back to the wheel, the next bucket already arriving at the bottom. The "?"
// stays on the casing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { Bagger, SoilBurst, Worker3D } from "../../three/Bagger";
import { anc, Ask, BITE_AT, bucketAt, camKeys, CASING_ASK, HOOK_W0, k01, MineStage, OMEGA, pulse, sinceBucket, W } from "./props";
import { HOOK_C } from "./Hook";

const A: Record<string, CamAnchor> = {
  wheel: anc([77, 12, 4.6], HOOK_C, [-0.3, 0.1, 1], 8.5),
  // the whole wheel with the worker at its foot, a little from below so it towers
  tall: anc([74, 10.5, 8], HOOK_C, [-0.2, 0.02, 1], 11),
  // the bite, pulled back so the wheel's lower quarter and the wall it cuts both read
  teeth: anc([BITE_AT[0] - 2, BITE_AT[1] + 1.5, BITE_AT[2]], HOOK_C, [-0.45, 0.12, 1], 7.5),
};
/** The beat's camera: the director's sizes; on "rolling" the same size moves to the whole wheel over the worker. */
const CAMS: WordCam[] = [
  { sec: 0, size: "medium", on: "wheel" },
  { at: "rolling", size: "medium", on: "tall" },
  { at: "biting", size: "close", on: "teeth" },
  { at: "bottom", size: "medium", on: "wheel" },
];
/** The wheel keeps the hook's turn (it never stops between the beats). */
export const RING_W0 = HOOK_W0 + 4.6;

const Ring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wheelW = m.at("wheel", 3);
  const tall = m.at("rolling", 12);
  const earth = m.at("earth", 45);
  const buckets = m.at("buckets", 70);
  const biting = m.at("biting", 85);
  const sweeps = m.at("sweeps", 98);
  const bottom = m.at("bottom", 110);
  const wheel = RING_W0 + f * OMEGA;
  // the bucket at the face on "bucket": it lights, bites, then sweeps up full; the next one lights on "bottom"
  const one = bucketAt(-0.6, RING_W0 + buckets * OMEGA);
  const next = bucketAt(-0.6, RING_W0 + bottom * OMEGA);
  const lit = f >= bottom ? next : f >= buckets ? one : -1;
  const litK = f >= bottom ? k01(f, bottom, 8) : k01(f, buckets, 8) * (1 + 0.4 * pulse(f, sweeps, 10));
  const since = sinceBucket(f, RING_W0);
  const worker: V3 = [68, 0, 14];
  const look = f >= biting && f < bottom ? W(BITE_AT, HOOK_C) : W([77, 12, 4.6], HOOK_C);
  return (
    <MineStage f={f} c={HOOK_C} shadow={6} overlay={<SourceLine p={p} y={1250} />}
      world={<>
        <Camera3D keys={camKeys(p, A, 34, 28, CAMS)} seed="v3121-ring" drift={0.004} />
        <Focus at={look} range={f >= biting && f < bottom ? 1.2 : 3} />
        <Ask at={CASING_ASK(HOOK_C)} px={110} />
      </>}>
      <Bagger hit={[earth, biting, sweeps]} f={f} wheel={wheel} t={f} stream={1} travel={f * 0.17} teeth={0.9 * Math.max(pulse(f, wheelW, 10), pulse(f, biting, 12))} lit={lit} litK={Math.min(1, litK)} />
      {/* the worker at the wheel's foot, looking up */}
      <Worker3D position={worker} rotation-y={-0.4 + 0.3 * k01(f, tall, 14)} vest hat="hard" turn={0.2 + 0.25 * k01(f, tall, 14)} hands={[[-0.2, 0.15, 0.25], [0.25, -0.04, 0.06]]} />
      {f >= earth && <SoilBurst at={BITE_AT} t={f - earth} n={34} size={0.65} dir={[-0.7, 1.5, 0.3]} seed={5} />}
      {f >= biting && <SoilBurst at={BITE_AT} t={f - biting} n={30} size={0.5} dir={[-0.5, 1.8, 0.5]} seed={6} />}
      <SoilBurst at={BITE_AT} t={since} n={16} size={0.45} dir={[-0.6, 1.2, 0.3]} seed={2} />
    </MineStage>
  );
};
export default Ring;
