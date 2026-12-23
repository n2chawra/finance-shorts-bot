// Hook: "Every namesake flew home, New South Wales first. Who wins?" One continuous shot. Frame 0 is already close on
// Australia's south-east with New South Wales rocking loose, half lifted off its coast, a dashed hole opening under it.
// On "flew" it tears free (dust and chips off the coast) and climbs; on "home" the camera eases back to all of
// Australia while the arc draws up toward the north-west and, at the top of the frame, New Guinea lifts off too (every
// namesake leaves); on "Wales" the Welsh dragon pours across the piece; on "wins" a big "?" drops at the arc's end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Glow, INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel, Slide, useAt } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { SlideRing, ringAt } from "../../flat/slidering";
import { Arc, Clouds, Debris, Grow, Hole, NSW, On, PinFlag, QMark, SEA, TO, Wipe, World, flyScale, mixF } from "./props";

/** The tear: a bright crack running along New South Wales' land borders (not its coast), from frame 0 to "flew". */
const Tear: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const at = useAt();
  if (k <= 0) return null;
  const border = [...NSW.slice(12), ...NSW.slice(0, 6)];
  const pts = border.map((q) => at(q)).filter((q): q is [number, number] => !!q);
  const zig = pts.flatMap((q, i) => (i ? [[(pts[i - 1]![0] + q[0]) / 2 + ((i * 37) % 2 ? 12 : -12), (pts[i - 1]![1] + q[1]) / 2 + ((i * 53) % 2 ? -10 : 10)], q] : [q]));
  const d = zig.map((q, i) => `${i ? "L" : "M"}${q[0]!.toFixed(1)},${q[1]!.toFixed(1)}`).join(" ");
  const n = Math.max(1, Math.floor(zig.length * Math.min(1, k)) - 1), tip = zig[n]!;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} opacity={0.5} />
      <path d={d} fill="none" stroke="#fff6d8" strokeWidth={12} strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} />
      {k < 1 ? <Glow x={tip[0]!} y={tip[1]!} r={70 + 12 * Math.sin(t / 2)} color="#ffd84a" o={0.8} /> : null}
    </g>
  );
};

const END: [number, number] = [135.5, -15.5];   // the arc's end, still in frame: where the "?" waits

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fl = m.at("flew", 39), ho = m.at("home", 45), wl = m.at("wales", 69), fi = m.at("first", 79), wi = m.at("wins", 105);
  // camera: close on the piece (already moving at frame 0), easing back to all of Australia from "flew" to past "home"
  const f = mixF({ center: [148.9, -32.6], scale: 3500 }, { center: [141, -26.5], scale: 1900 }, m.lerp([fl - 6, ho + 44], [0, 1], (q) => q));
  // the piece: rocking loose before "flew", then torn free and climbing a little along its route
  const rock = m.t < fl ? Math.sin(m.t / 2.2) * 0.006 * (0.5 + m.t / fl) : 0;
  const k = 0.011 + rock + m.lerp([fl, ho + 40], [0, 0.03]);
  const lift = 1.5 + 0.4 * m.lerp([0, fl], [0, 1]) + 1.2 * m.lerp([fl, fl + 18], [0, 1]) + 0.12 * Math.sin(m.t / 7);
  const at = ringAt(NSW, TO.nsw, k);
  // rocking loose before "flew"; once the dragon is on it, it sways in the air like a flag on the wind (settling to 0
  // by the last frame, where the next beat picks it up)
  const tilt = m.t < fl + 10 ? Math.sin(m.t / 3.1) * 2.6 * (1 - m.lerp([fl, fl + 10], [0, 1]))
    : Math.sin((m.t - wl) / 6) * 2.2 * m.lerp([wl, wl + 10], [0, 1]) * (1 - m.lerp([m.end - 10, m.end], [0, 1]));
  const flag = m.lerp([wl - 3, wl + 10], [0, 1]);
  const png = m.lerp([ho + 6, m.end], [0, 0.03], (q) => q);
  const cut = 16;
  if (m.t < cut) {
    // frame 0, a flash-forward to the guinea beat: the island of New Guinea mid-flight toward tiny Guinea, a "?" ahead
    const q = 0.03 + m.t * 0.0012;
    return (
      <Stage p={p} bg={SEA} vignette={0.3}>
        <View zoom={1.04 + m.t * 0.003}>
          <World f={{ center: [137.5, -4.5], scale: 2300 }}>
            <Arc a={[142, -5.5]} b={TO.png} k={1} bow={200} width={14} />
            <Slide name="Papua New Guinea" to={TO.png} k={q} fill="#f39c4a" ghost={1} />
            <Slide name="Western New Guinea" to={TO.westNG} k={q} fill="#f39c4a" />
            <MapLabel at={[139, -0.8]} text="NEW GUINEA" size={60} />
          </World>
        </View>
        <QMark x={230} y={520} k={1} t={m.t} size={260} />
        <Flash k={m.pulse(cut - 1, 3) * 0.8} />
      </Stage>
    );
  }
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <Flash k={m.pulse(cut, 4) * 0.5} />
      <View zoom={1.0 + 0.05 * m.lerp([0, fl], [0, 1], (q) => q) * (1 - m.lerp([fl, ho + 20], [0, 1])) + 0.025 * m.pulse(fl + 2, 7)}>
        <World f={f} colors={{ Australia: { fill: "#e8c27a", k: 1 } }}>
          <Tear k={m.lerp([0, fl], [0.12, 1], (q) => q)} t={m.t} />
          <Hole ring={NSW} k={0.8 + 0.2 * m.lerp([fl, fl + 10], [0, 1])} />
          {/* New Guinea sets off too, at the top of the frame: every namesake is leaving */}
          <Slide name="Papua New Guinea" to={TO.png} k={png} fill="#f2cf86" ghost={m.lerp([ho + 6, ho + 16], [0, 1])} />
          <Slide name="Western New Guinea" to={TO.westNG} k={png} fill="#f2cf86" />
          <Arc a={[147, -32]} b={[120, -8]} k={1} bow={160} />
          <PinFlag at={[131.5, -26.5]} flag="Australia" k={m.pop(ho + 10)} t={m.t} w={110} />
          <MapLabel at={[131.5, -23]} text="AUSTRALIA" size={58} k={m.lerp([ho + 8, ho + 16], [0, 1])} hit={fi} />
          <On at={at} draw={(x, y) => <Debris x={x + 40} y={y + 40} p={m.lerp([fl, fl + 22], [0, 1], (q) => q)} n={14} spread={260} />} />
          <On at={at} draw={(x, y) => <ImpactRing x={x} y={y} r={150} p={m.lerp([fl, fl + 16], [0, 1], (q) => q)} color="#ffffff" flat={0.5} />} />
          <On at={[150.5, -35.5]} draw={(x, y) => (m.t < fl + 4 ? <Debris x={x} y={y} p={((m.t + 4) % 16) / 16} n={6} spread={120} seed={Math.floor((m.t + 4) / 16)} /> : null)} />
          {/* clouds slide under it once it is airborne: it is flying, not being panned past */}
          <Clouds k={m.lerp([fl + 4, fl + 16], [0, 1])} t={m.t} n={5} seed={2} o={0.7} />
          <On at={at} draw={(x, y) => (
            <Grow x={x} y={y} s={flyScale(lift)}><g transform={`rotate(${tilt} ${x} ${y})`}>
              <SlideRing ring={NSW} to={TO.nsw} k={k} lift={lift} fill="#f39c4a" ghost={0} />
              <Wipe x={x - 40} y={y - lift * 26} r={700} k={flag}>
                <SlideRing ring={NSW} to={TO.nsw} k={k} lift={lift} fill="#00b140" flag="Wales" ghost={0} />
              </Wipe>
            </g></Grow>
          )} />
          <SlideRing ring={NSW} to={TO.nsw} k={k} lift={lift} fill="none" ghost={0} opacity={0} label="NEW SOUTH WALES"
            labelSize={(m.t < ho ? 66 : 52) + 14 * m.pulse(wl + 4, 8)} />
          
        </World>
      </View>
      {/* the open question, on screen from the shot's first frame: where the arc heads, off the top-left */}
      <QMark x={250} y={500} k={1} t={m.t} size={260 + 60 * m.pulse(wi + 6, 10)} />
    </Stage>
  );
};
export default Hook;
