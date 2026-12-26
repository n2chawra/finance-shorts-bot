// Rock: "तभी एक विशाल चट्टान लुढ़कती आई, और मंदिर के पीछे अटक गई।"
// The same night, behind the temple from above. "तभी": over the temple's roof, looking up the valley: a huge grey rock
// heaves up out of the brown flood far up the slope. "चट्टान": it rolls end over end down the water toward the temple's
// back, the camera following it. "पीछे": it grinds over the ground a few steps behind the back wall, the '?' over that
// very spot. "अटक": it jams against the ground and stops dead in a burst of spray and mud, wedged behind the temple
// right where the '?' was; from that moment the flood parts on the rock.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BhimShila, CamNow, flashAt, k01, KedarWorld, kickAt, KV, Lightning, motion, Query, SHILA, Spray } from "./props";
import { KedarSet, NEAR, Tumbler, WALL_FLOOD, waterY, SWEPT } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Z_FROM = -82;
const [, H] = SHILA.size;
const CY = (H - SHILA.sink) / 2;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
/** the end view: upstream, the lodged rock in front and the temple's back wall right behind it */
const END = { pos: [9.5, 5.2, -41] as V3, look: [0, 2.2, -21] as V3 };

const Rock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const tabhi = m.at("तभी", 3);
  const chattan = Math.max(m.at("चट्टान", 27), tabhi + 12);
  const ludhak = Math.max(m.at("लुढ़कती", 40), chattan + 6);
  const mandir = Math.max(m.at("मंदिर", 62), ludhak + 8);
  const peeche = Math.max(m.at("पीछे", 75), mandir + 6);
  const atak = Math.max(m.at("अटक", 83), peeche + 6);
  const lodged = f >= atak;
  // shallow behind the temple, so the rock stands well out of the water
  const flood = { ...WALL_FLOOD, level: 0.5 };
  // the rock's run: it heaves up out of the brown water on "तभी" a little up the valley, rolls end over end down at the
  // temple on "चट्टान" / "लुढ़कती", grinds over the yard from "पीछे" and stops dead on "अटक"; heavy, so it slows as it grinds
  const pos = (ff: number) => {
    const u = ease(k01(ff, tabhi, Math.max(20, atak - tabhi)) * 0.5 + 0.5) * 2 - 1;
    const uu = Math.max(0, u);
    const z = Z_FROM + (KV.shila[2] - Z_FROM) * uu;
    const x = 2.2 * Math.sin(uu * 2.6) * (1 - uu);
    return { u: uu, x, z };
  };
  const { u, x, z } = pos(f);
  const wy = waterY(x, z, f, flood);
  const rise = k01(f, tabhi - 2, 10);
  const grind = k01(f, peeche, Math.max(4, atak - peeche));
  const y = lodged ? 0 : Math.max(0, (wy - CY + 0.6) * (1 - grind)) - 3.5 * (1 - rise);
  const roll = lodged ? 4 * Math.PI : 4 * Math.PI * u - 0.12 * kickAt(f, peeche, 10);
  const jolt = 0.22 * kickAt(f, atak, 8);
  const rockAt: V3 = [x, y + CY, z];
  // the camera rides ahead of the rock, looking up the valley at it as it comes (down the flood toward the temple), then
  // swings out beside the temple's back corner as it grinds in and lodges: one move, one turn
  const follow: V3 = [rockAt[0], Math.max(1.6, rockAt[1]), Math.min(rockAt[2], KV.shila[2])];
  const chase = { pos: [follow[0] + 14, follow[1] + 5.5, follow[2] + 16] as V3, look: [follow[0], follow[1] + 0.2, follow[2] - 4] as V3 };
  const t = ease(k01(f, mandir - 4, Math.max(16, atak - mandir + 10)));
  const sway = Math.sin(f * 0.05) * 0.15;
  const camPos = mix(chase.pos, END.pos, t), camLook = mix(chase.look, END.look, t);
  const pose = { pos: [(camPos[0] + sway) * NEAR, camPos[1] * NEAR, camPos[2] * NEAR] as V3, look: [camLook[0] * NEAR, camLook[1] * NEAR, camLook[2] * NEAR] as V3, fov: 44 - 2 * t };
  const qAt: V3 = [KV.shila[0], 7, KV.shila[2]];
  const dist = Math.hypot(camPos[0] - qAt[0], camPos[1] - qAt[1], camPos[2] - qAt[2]);
  const bolts = [tabhi + 1, atak + 1];
  return (
    <KedarWorld f={f} look={pose.look} focus={pose.look} night={1} s={NEAR} flash={flashAt(f, bolts)} shadowBox={12}>
      <CamNow pose={pose} />
      <KedarSet gone={SWEPT} f={f + 860} s={NEAR} night={1} rain={0.9} flood={flood} rainAt={[0, 16, -40]} rainBox={[70, 40, 90]}>
        <group position={[rockAt[0], rockAt[1] + jolt, rockAt[2]]} rotation-x={roll}>
          <group position={[0, -CY, 0]}>
            <BhimShila f={f} wet={1} ground={false} bed={lodged} hit={lodged ? [atak] : undefined} hitAt={[0, 1.2, -SHILA.size[2] / 2]} />
          </group>
        </group>
        {/* smaller rocks running with it */}
        <Tumbler f={f} seed="r1" size={1.4} x0={-6} z0={-95} v={0.55} flood={flood} />
        <Tumbler f={f} seed="r2" size={1.8} x0={6} z0={-110} v={0.5} flood={flood} />
        {/* the '?' over the spot it stops on, gone as it lodges */}
        <Query at={qAt} k={k01(f, peeche - 10, 8) * (1 - k01(f, atak, 6))} s={0.1 * dist} t={f} />
        {/* "लुढ़कती": brown spray thrown up as it turns over; mud and spray as it jams */}
        <Spray f={f} at={[x + 3.6, Math.max(0.5, wy - 0.5), z + 1]} hit={ludhak} s={0.28} len={24} color="#6e5c49" />
        <Spray f={f} at={[KV.shila[0], 0.5, KV.shila[2] - 2.5]} hit={atak} s={0.18} len={24} color="#5e4f40" />
        {/* the lamp on the temple's back corner, lighting the yard behind it */}
        <pointLight position={[7, 6.5, -16.5]} color="#ffcf9a" intensity={0.9} distance={9} decay={0} />
        <Lightning f={f} hits={bolts} at={[-140, 520, -920]} len={420} width={4} seed="rock" />
      </KedarSet>
    </KedarWorld>
  );
};
export default Rock;
