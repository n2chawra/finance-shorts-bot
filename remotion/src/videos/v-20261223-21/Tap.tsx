// Tap: "So what's the catch? One pool has one tap, and all three are drinking from it at once."
// The memory lake on the studio floor (medium), the red "?" from beat two still on its outlet. "catch": the "?" blinks;
// "One": the lake shrinks into one tank and rises onto its stand; "pool": its level wobbles; "tap" (close): one tap at
// its bottom opens and a stream pours (the "?" goes); "three": three troughs branch off toward the CPU, the GPU and the
// Neural Engine on the floor; "drinking": all three pull at once and the stream thins; "once" (medium, the troughs):
// a red ring flashes round the tap: the limit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Tap as TapPiece, TECH, type V3 } from "../../three/index";
import { A_TAP, camKeys, DROP, Drinker, IllTag, k01, RED, Studio, Tank, TANK_R, TANK_Y, TAP_AT, TARGETS, Punch } from "./props";

const NAMES = ["CPU", "GPU", "NEURAL ENGINE"];
const COLS = [TECH.amber, TECH.lime, TECH.violet];

const Tap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const catchF = m.at("catch", 33);
  const one = m.at("one", 40);
  const pool = m.at("pool", 47);
  const tap = m.at("tap", 70);
  const three = m.at("three", 92);
  const drinking = m.at("drinking", 107);
  const once = m.at("once", 137);
  const shrink = k01(f, one, 22);
  const r = 2.4 + (TANK_R - 2.4) * shrink;
  const y = 0.02 + (TANK_Y - 0.02) * shrink;
  const wobble = f >= pool ? 0.6 + 0.4 * Math.sin((f - pool) * 0.5) * Math.exp(-(f - pool) / 40) : 0.35;
  const stream = k01(f, tap, 10) * (0.85 - 0.5 * k01(f, drinking, 16));
  const rel = TARGETS.map((t) => [t[0] - TAP_AT[0], t[1] - TAP_AT[1], t[2] - TAP_AT[2]] as V3);
  const askOn = f < tap && (f < catchF || Math.floor((f - catchF) / 8) % 2 === 0);
  return (
    <Studio f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A_TAP)} seed="v2321-tap" />
      <Focus at={f < tap ? [0, y + 0.3, 0] : f < once ? [0, TANK_Y - 0.6, 0] : A_TAP.channels!.look} range={3} />
      <Punch f={f} hit={[pool, drinking, once]} at={[0, TANK_Y, 0]}><Tank f={f} r={r} y={y} ripple={wobble} level={0.8 + 0.06 * Math.sin(f * 0.2) * (f >= pool ? 1 : 0)} /></Punch>
      {shrink >= 0.999 && (
        <TapPiece position={TAP_AT} stream={stream} targets={rel.filter((_, i) => f >= three + i * 3)} limit={k01(f, once, 6)} f={f} drop={DROP} />
      )}
      {TARGETS.map((t, i) => <Drinker key={i} at={t} color={COLS[i]!} lit={k01(f, three + i * 3, 8) * (0.5 + 0.5 * k01(f, drinking, 10))} />)}
      {TARGETS.map((t, i) => (
        <Label3D key={i} at={[t[0], 0.3, t[2]]} offset={i === 0 ? [-0.5, 0.45, 0.5] : i === 2 ? [0.55, 0.45, 0.5] : [0, -0.5, 0.6]} text={NAMES[i]!} start={three + i * 3} px={56} color={COLS[i]!} align="center" />
      ))}
      {askOn && <Label3D at={[0, y - 0.05, r * 1.05]} offset={[0, 0.55, 0.2]} text="?" start={-30} px={96} color={RED} align="center" />}
      <Label3D at={[0.15, TANK_Y - 0.25, 0.15]} offset={[0.8, 0.25, 0.2]} text="ONE TAP" start={tap + 4} end={once} px={56} color={TECH.white} />
      <Label3D at={[0, TANK_Y - 0.2, 0.3]} offset={[0.9, 0.35, 0.2]} text="THE LIMIT" start={once + 2} px={58} color={RED} />
    </Studio>
  );
};
export default Tap;
