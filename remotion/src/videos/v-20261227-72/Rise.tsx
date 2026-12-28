// Rise: "दीवार परत दर परत उठती, तो बगल में मिट्टी की ढलान भी।"
// Beside the tower as it goes up, years earlier: the storeys half built, the earth ramp against the west face reaching
// its top. "दीवार": granite blocks of a new course drop into place one after another along the wall's west edge, men
// on the top guiding them. "परत": the course is laid, the tower one course higher; course after course follows
// ("परत दर परत"), the blocks of each landing before it is laid. "ढलान": men on the ramp's top tip their baskets of
// earth and the ramp is built up to the new top; then tower and ramp rise together, course after course, in a quick
// time-lapse to the top course, the ramp running out farther across the plain as it grows (it keeps its gentle slope),
// and the camera pulls back wide to see both.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import {
  addV, builtAt, camPath, CK, clamp01, cutOf, EarthFall, GraniteRow, k01, Labourer, lerp, LONG_K, Plain, restHands, shapeOf, SiteRamp, SiteWorld,
  smooth, VIMANA_COURSE, VIMANA_COURSES, vimanaHalf, Vimana, gp, BasketCarrier, Puff,
} from "./siteset";

/** the courses laid when the beat opens, and the first course's landing time between them */
const N0 = 40;

const Rise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const dvr = m.at("दीवार", 9);
  const parat = Math.max(m.at("परत", 17), dvr + 6);
  const dh = Math.max(m.at("ढलान", 89), parat + 30);
  // the courses: one at "परत", then one every `step` frames until "ढलान", then a time-lapse to the top course
  const step = Math.max(14, Math.floor((dh - parat) / 4));
  const before = f < parat ? 0 : Math.min(4, 1 + Math.floor((f - parat) / step));
  const lapse = smooth(dh + 6, end - 2, f);
  const nStep = N0 + before;
  const nFloat = f < dh + 6 ? nStep : lerp(nStep, VIMANA_COURSES, lapse);
  const n = Math.min(VIMANA_COURSES, Math.floor(nFloat + 1e-6));
  const cut = cutOf(n);
  // the next course's blocks landing on the top, one by one, before it is laid
  const nextAt = (k: number) => (k === 0 ? parat : parat + k * step);
  const k = f < parat ? 0 : Math.min(4, 1 + Math.floor((f - parat) / step));
  const landFrom = k === 0 ? Math.min(dvr, parat - 6) - 2 : nextAt(k - 1) + 2;
  const landTo = k < 4 ? nextAt(k) : dh;
  const land = f < dh ? clamp01((f - landFrom) / Math.max(4, landTo - landFrom - 2)) : 0;
  // the ramp: one course behind until the baskets are tipped on "ढलान", then with the tower
  const rampN = f < dh ? N0 : lerp(N0, nFloat, k01(f, dh, 10));
  const H = Math.max(VIMANA_COURSE, rampN * VIMANA_COURSE);
  const s = shapeOf(H * LONG_K, H);
  const tip = k01(f, dh - 2, 10);
  const lapsing = f > dh + 8;

  const top0 = cutOf(N0);
  const cam = camPath(f, [
    CK(0, [-46, top0 + 20, 40], [-11, top0 - 1.5, 0], 40),
    CK(dvr, [-44, top0 + 20.5, 38], [-10, top0 - 0.5, 0], 40, 16),
    CK(dh, [-24, 80, 128], [-6, 28, 0], 46, 26),
  ], 18, 0, end);
  const xe = -vimanaHalf(Math.max(0.3, cut - 0.2));
  const menTop: V3[] = [[xe + 3.2, cut, -6.5], [xe + 3.4, cut, 1.2], [xe + 3.1, cut, 7.6]];
  return (
    <SiteWorld f={f} pose={cam}>
      <Plain huts />
      <Vimana built={builtAt(n)} court={false} />
      {!lapsing && <GraniteRow x={xe + 1.25} y={cut} half={Math.max(4, -xe - 2.5)} k={land} />}
      {!lapsing && menTop.map((at, i) => (
        <Labourer key={i} feet={at} yaw={Math.PI} hands={[addV(at, [-0.55, 0.55 + 0.1 * Math.sin(f * 0.2 + i), -0.25]), addV(at, [-0.55, 0.5, 0.25])]} lean={0.45} crouch={0.3} turban={i % 2 ? "#d9832b" : "#f2ede0"} />
      ))}
      <SiteRamp s={s}>
        {!lapsing && [0, 1, 2].map((i) => {
          // basket men near the ramp's upper end: they carry earth up and, on "ढलान", tip it out at their feet
          const x = s.length - 5 - i * 4.2 - (1 - tip) * 1.2 * (f / 40);
          const z = (i - 1) * 3.8;
          const g = gp(s, x, z);
          return (
            <group key={i}>
              <BasketCarrier feet={g} yaw={0} walk={f / 22 + i * 0.3} full={1 - tip} turban={["#f2ede0", "#b8362b", "#c9a43a"][i]} />
              <EarthFall at={addV(g, [0.55, 1.9, 0])} ground={g[1]} t={f} k={tip * (1 - k01(f, dh + 8, 10))} n={36} spread={0.35} grain={0.045} seed={`rb${i}`} />
            </group>
          );
        })}
        <Puff at={gp(s, s.length - 9, 0)} f={f} hit={dh + 4} r={3} seed="rip" len={30} />
        {!lapsing && <Labourer feet={gp(s, s.length - 18, 4.5)} yaw={0} hands={restHands(gp(s, s.length - 18, 4.5), 0)} lean={0.06} turban="#efe6cf" />}
      </SiteRamp>
    </SiteWorld>
  );
};
export default Rise;
