// Wash: "भागीरथी में पत्थर डालो, धारा उन्हें पल में बहा ले जाती है।"
// The hook's ? stays over the bank. Before the dam: across the full, fast Bhagirathi a dump truck stands on the far bank ("भागीरथी"); "पत्थर": its body
// tips and the boulders slide off the tail one after another, arcing out over the current; "धारा": each lands with a
// white splash and the water piles foam over them; "बहा": the current takes them, rolling and bobbing downstream,
// the camera turning to follow them until they go under.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, DumpTruck, Gorge, ground, K, k01, motion, Spray, TehriScale, TehriWorld, Tumble, Water } from "./props";
import { camFront, QFace } from "./shots";

const TX = -150, TZ = -44;
const Wash: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pat = m.at("पत्थर", 29);
  const dhara = m.at("धारा", 53);
  const baha = m.at("बहा", 85);
  const ty = ground(TX, TZ - 2);
  const drop = pat + 6;
  const pose = camPath(f, [
    K(0, [-10, 40, 26], [-180, ty, -24], 52),
    K(pat - 4, [-126, 10, 14], [-150, ty, -36], 40, 22),
    K(baha - 4, [-104, 14, 22], [-122, 4, -22], 44, 20),
    K(baha + 14, [-92, 14, 22], [-108, 4, -22], 44, 30),
  ], 22, 0, 120);
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={8}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge />
        <Water f={f} x0={-1700} x1={1700} level={6} flow={0.09} rapids={0.5} />
        <DumpTruck at={[TX, ty, TZ]} rot={Math.PI / 2} tip={k01(f, pat - 4, 16) * (1 - k01(f, baha + 10, 20))} load={1 - k01(f, drop, 20)} />
        <Tumble f={f} from={[TX + 1, ty + 3.2, TZ + 6.5]} drop={drop} wash={baha - 4} toward={-8} surface={6} n={14} size={0.9} />
        {/* the current piling white over the heap: bursts of foam one after another until it lets go */}
        {Array.from({ length: 6 }, (_, i) => <Spray key={i} f={f} at={[TX - 4 + (i % 3) * 4, 6, -26 + (i % 2) * 5]} hit={dhara - 4 + i * 6} s={0.42} len={22} />)}
      </TehriScale>
      {/* the hook's question stays on the gorge until the answer starts */}
      {(() => { const q = camFront(pose, 2.2, 0.08, 0.42); return <QFace at={q.at} yaw={q.yaw} k={1} s={0.5} t={f + 130} />; })()}
    </TehriWorld>
  );
};
export default Wash;
