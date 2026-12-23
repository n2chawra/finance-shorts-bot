// Pour: "That's why Apple keeps widening that tap: {fact1} gigabytes a second on the M-Five, more than {fact6} times the
// M-One."
// Close on the M5 tank's one tap, its stream thin from the last beat. "Apple": the tank's name plate lights; "widening":
// the tap's collar opens wider and the stream thickens, all three troughs full again; "tap": a gauge on the tap's pipe
// swings up; "gigabytes" (medium, the gauge): the bandwidth lands under the gauge; "M-Five": the M5 tag on the tap
// lights; "times": the M1's smaller tank slides in beside it, its narrow tap a trickle; "M-One" (wide, both): a bracket
// spans the two streams and the multiple lands on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, glow, Label3D, mat, Tap as TapPiece, TapGauge, TECH, type V3 } from "../../three/index";
import { A_TAP, camKeys, DROP, Drinker, IllTag, k01, q, Studio, Tank, TANK_R, TANK_Y, TAP_AT, TARGETS, Punch } from "./props";

type Params = { fig?: { bw?: string; m1?: string } };
const COLS = [TECH.amber, TECH.lime, TECH.violet];
const M1_X = -2.55;
const GAUGE: V3 = [0.95, TANK_Y - 0.55, 0.3];

/** A solid figure plate drawn over the 3D (screen space, in the empty sky above the tanks), so no model crosses it. */
const Plate: React.FC<{ f: number; start: number; end?: number; fig: string; top: string; sub: string; color: string }> = ({ f, start, end, fig, top, sub, color }) => {
  if (f < start || (end !== undefined && f > end + 8)) return null;
  const a = Math.min(1, (f - start) / 8) * (end !== undefined ? Math.min(1, Math.max(0, (end + 8 - f) / 8)) : 1);
  const k = Math.min(1, (f - start) / 16);
  const s = 0.9 + 0.1 * Math.min(1, (f - start) / 6);
  return (
    <div style={{ position: "absolute", top: 330, left: 0, right: 150, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ transform: `scale(${s})`, padding: "18px 40px", borderRadius: 18, background: "rgba(8,12,24,0.92)", border: `3px solid ${color}`, textAlign: "center", fontFamily: "Poppins, sans-serif", color: "#eef2fa" }}>
        {top && <div style={{ fontSize: 48, fontWeight: 600, letterSpacing: 3 }}>{top}</div>}
        <div style={{ fontSize: 150, fontWeight: 800, lineHeight: 1.05, color }}>{countText(fig, k)}</div>
        <div style={{ fontSize: 50, fontWeight: 600 }}>{sub}</div>
      </div>
    </div>
  );
};

const Pour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const apple = m.at("apple", 28);
  const widening = m.at("widening", 46);
  const tap = m.at("tap", 65);
  const gb = m.at("gigabytes", 111);
  const mfive = m.at("mfive", 157);
  const times = m.at("times", 194);
  const mone = m.at("mone", 213);
  const wide = k01(f, widening, 20);
  const rel = TARGETS.map((t) => [t[0] - TAP_AT[0], t[1] - TAP_AT[1], t[2] - TAP_AT[2]] as V3);
  const slideIn = k01(f, times, 16);
  const m1x = M1_X - 3.5 * (1 - slideIn);
  const bracket = k01(f, mone, 10);
  return (
    <Studio f={f} overlay={<><IllTag /><SourceLine p={p} y={250} />
      {fig.bw && <Plate f={f} start={gb} end={times + 4} fig={fig.bw} top="" sub="gigabytes a second" color={TECH.cyan} />}
      {fig.m1 && <Plate f={f} start={Math.min(mone, times + 8)} fig={fig.m1} top="MORE THAN" sub="times the M1" color={TECH.amber} />}
    </>}>
      <Camera3D keys={camKeys(p, A_TAP)} seed="v2321-pour" />
      <Focus at={f < gb ? [0, TANK_Y - 0.7, 0.2] : f < mone ? GAUGE : A_TAP.both!.look} range={3.5} />
      <Punch f={f} hit={[widening, gb, mone]} at={[0, TANK_Y, 0]}><Tank f={f + 154} r={TANK_R} y={TANK_Y} ripple={0.4 + 0.3 * wide} /></Punch>
      {/* the tank's name plate */}
      <mesh position={[0, TANK_Y + 0.2, TANK_R * 1.1 + 0.01]} material={glow(TECH.cyan, q(0.1 + 0.4 * k01(f, apple, 10)))}><planeGeometry args={[0.9, 0.05]} /></mesh>
      <TapPiece position={TAP_AT} stream={0.35 + 0.65 * wide} targets={rel} limit={0.6 * (1 - wide)} f={f + 154} drop={DROP} />
      {/* the collar that opens wider on "widening" */}
      <mesh position={[TAP_AT[0], TAP_AT[1] - 0.3, TAP_AT[2]]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, q(0.5 + 0.5 * wide))}><torusGeometry args={[0.14 + 0.12 * wide, 0.03, 10, 40]} /></mesh>
      {/* the gauge on the tap's pipe */}
      <mesh position={[0.5, TANK_Y - 0.45, 0.1]} rotation-z={Math.PI / 2} material={mat("brushed", "#aab1bc")}><cylinderGeometry args={[0.05, 0.05, 0.6, 12]} /></mesh>
      <TapGauge position={GAUGE} r={0.42} k={0.1 + 0.8 * k01(f, tap, 30, (x) => 1 - (1 - x) ** 3)} glowK={0.4 + 0.6 * k01(f, tap, 10)} />
      {TARGETS.map((t, i) => <Drinker key={i} at={t} color={COLS[i]!} lit={0.4 + 0.6 * wide} />)}
      {/* the M1: a smaller tank, its tap a trickle */}
      {slideIn > 0.001 && (
        <group position={[m1x, 0, 0]}>
          <Tank f={f + 77} r={0.6} y={TANK_Y} ripple={0.2} lit={0.45} />
          <TapPiece position={[0, TANK_Y, 0]} stream={0.08} targets={[]} f={f} drop={DROP} />
        </group>
      )}
      <Label3D at={[0, TANK_Y + 0.25, TANK_R * 1.1]} offset={[-0.5, 0.45, 0.3]} text="APPLE M5" start={apple} end={times + 4} px={58} color={TECH.white} />
      <Label3D at={[0.1, TANK_Y - 0.3, 0.2]} offset={[-0.95, -0.15, 0.3]} text="M5 TAP" start={mfive} end={times + 4} px={54} color={TECH.cyan} />
      {slideIn > 0.5 && <Label3D at={[m1x, TANK_Y + 0.2, 0.66]} offset={[0, 0.5, 0.3]} text="M1" start={times + 6} px={60} color="#c9ced8" align="center" />}
      {bracket > 0.02 && (
        <group position={[M1_X, TANK_Y - 1.0, 0.4]}>
          <mesh position={[(-M1_X * bracket) / 2, 0, 0]} material={glow(TECH.white, 0.95)}><boxGeometry args={[-M1_X * bracket, 0.035, 0.035]} /></mesh>
          <mesh position={[0, 0.09, 0]} material={glow(TECH.white, 0.95)}><boxGeometry args={[0.035, 0.2, 0.035]} /></mesh>
          {bracket > 0.95 && <mesh position={[-M1_X, 0.09, 0]} material={glow(TECH.white, 0.95)}><boxGeometry args={[0.035, 0.2, 0.035]} /></mesh>}
        </group>
      )}
    </Studio>
  );
};
export default Pour;
