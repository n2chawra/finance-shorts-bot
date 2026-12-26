// Flap: "The handle lifts a flap, and up to {fact2} gallons drop at once,"
// Close on the tank, full and still: "handle" a hand slides in and hooks the handle; "lifts" it presses, the lever
// rises and the chain goes taut; "flap" the red flapper swings open and the tank's water starts down through the hole
// into the bowl; "up" a gauge on the wall over the tank drops in and rolls to the gallons; "drop" the camera eases back
// to the whole toilet as the tank's level falls; "once" the rim jets burst into the bowl.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, Ticker, View, motion } from "../../flat/kit";
import { Pipe, ToiletCut } from "../../flat/house";
import { Bathroom, Chevrons, RimJets, Hand, TS, TX, TY, bigToilet, cam } from "./props";

type Params = { fig?: { gallons?: string } };

const Flap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gal = (p.beat.params as Params).fig?.gallons ?? "";
  const handle = m.at("handle", 18), lifts = m.at("lifts", 27), flap = m.at("flap", 43), up = m.at("up", 60), drop = m.at("drop", 110), once = m.at("once", 126);
  const c = cam(m, [{ f: 0, z: 1.22, cx: 400, cy: 660 }, { f: flap - 6, z: 1.28, cx: 380, cy: 680 }, { f: up - 4, z: 1.08, cx: 500, cy: 760 }], 56);
  const reach = m.lerp([handle - 14, handle + 2], [0, 1]);
  const push = m.lerp([lifts - 2, lifts + 8], [0, 1]);
  const open = m.lerp([flap - 4, flap + 8], [0, 1]);
  const tank = 1 - 0.8 * m.lerp([flap + 4, m.end], [0, 1], (x) => x);
  const pour = m.lerp([flap + 2, flap + 16], [0, 1]);
  const rim = 0.35 * m.lerp([drop - 4, drop + 8], [0, 1]) + 0.25 * m.pulse(once + 2, 8);
  const [hx, hy] = bigToilet.handle;
  const P = bigToilet.P;
  const hole = P(-0.95, 1.97);
  const chan: [number, number][] = [[hole[0], hole[1]], [hole[0], P(0, 1.75)[1]], [P(-0.32, 0)[0], P(0, 1.75)[1]]];
  return (
    <>
    <Stage p={p} bg="#cfe3f2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom deco t={f} />
        {/* the channel from the tank's hole to the bowl's rim, filling when the flap opens */}
        <Pipe points={chan} w={46} k={pour} t={f} flow={2} round={20} />
        <ToiletCut x={TX} y={TY} s={TS} t={f} tank={tank} flap={open} handle={push} handleDown bowl={0.6 + 0.2 * m.lerp([drop, m.end], [0, 1])} trap={0.47} />
        <RimJets bowl={0.6 + 0.2 * m.lerp([drop, m.end], [0, 1])} k={rim * 2} t={f} />
        <Chevrons pts={chan} k={pour} t={f} speed={1.2} n={3} size={30} o={pour} />
        {/* the tank's water swirling down to the hole once it's open */}
        {open > 0.3 ? [0, 1, 2].map((i) => {
          const q = ((f * 2 + i * 20) % 60) / 60;
          return <circle key={i} cx={hole[0] + (1 - q) * (60 - i * 20) * Math.cos(f / 5 + i * 2)} cy={hole[1] - (1 - q) * 90} r={10 * (1 - q) + 4} fill="#ffffff" stroke={INK} strokeWidth={3} opacity={0.8 * (1 - q)} data-probe="skip" />;
        }) : null}
        <Hand x={hx + TS * 0.26} y={hy} reach={reach} press={push} s={0.95} />
        {/* the gauge on the wall, piped to the tank */}
        {m.pop(up) > 0.02 ? <line x1={330} y1={330} x2={330} y2={400} stroke="#9aa3b2" strokeWidth={12} /> : null}
        <Ticker x={140} y={170} w={380} h={170} label="GALLONS" value={gal} from={gal.replace(/[0-9]/g, "0")} at={up + 12} k={m.pop(up)} hit={once} color="#7fd0ff" />
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Flap;
