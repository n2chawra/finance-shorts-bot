// Snap: "Because stopping a jet dead would snap it, even a wire that holds {fact3} pounds."
// The same illustration on the deck, seen from high over the port quarter so the whole bolted wire runs up the frame
// with the jet on it. "stopping": a ghost Hornet (x-ray skin) rolls in and its hook hits the taut wire. "dead": the wire
// gives no further; the jet jerks nose-down and shakes. "snap" (pushing in on the hook): the strands fray, flash and
// part in a burst of sparks, the two halves whipping back toward their bolts while the jet rolls on, slowing. "holds":
// a strength tag lands by the broken port half, its figure counting up. "pounds": a red SNAPS stamp lands on the break.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, glow, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, DECK, DeckWorld, Flash, HOOK_W, IllTag, Jet, k01, pulse, WIRE, WIRE_X } from "./props";
import { TIE_A } from "./Why";

type Params = { fig?: { strength?: string } };

const BREAK: V3 = [WIRE_X + 0.7, DECK.wireY + 0.1, 0];

const A: Record<string, CamAnchor> = {
  ...TIE_A,
  /** the whole tied wire running up the frame, the jet across it */
  wire: { look: [WIRE_X + 5.5, 0.6, -3], dir: [-0.42, 0.8, -0.62], d: 44 },
  /** the break: still wide enough for the whole jet and both whipping halves */
  break: { look: [WIRE_X + 4, 0.8, -3.5], dir: [-0.42, 0.78, -0.62], d: 72 },
  /** the port half and its tag, the stopped jet above */
  tag: { look: [WIRE_X + 3, 1.6, -6], dir: [-0.42, 0.72, -0.7], d: 38 },
};

/** A burst of big sparks and strand bits from the break, flying out and falling (frames since the break `a`). */
const Burst: React.FC<{ at: V3; a: number }> = ({ at, a }) => {
  if (a < 0 || a > 26) return null;
  const life = a / 26;
  return (
    <group>
      {Array.from({ length: 22 }, (_, i) => {
        const ang = (i / 22) * Math.PI * 2 + i * 0.7;
        const sp = 0.25 + (i % 5) * 0.07;
        const p: V3 = [at[0] + Math.cos(ang) * sp * a * 0.6 + 0.08 * a, at[1] + (0.18 + (i % 3) * 0.06) * a - 0.012 * a * a, at[2] + Math.sin(ang) * sp * a];
        if (p[1] < 0.05) return null;
        return (
          <mesh key={i} position={p} material={glow(life < 0.4 ? "#fff3c0" : "#ffb340", Math.max(0.05, 1 - life))}>
            <sphereGeometry args={[0.16 * (1 - life * 0.6), 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

const Snap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const stopping = m.at("stopping", 10);
  const dead = m.at("dead", 33);
  const snap = m.at("snap", 45);
  const holds = m.at("holds", 95);
  const pounds = m.at("pounds", 144);
  const xc = WIRE_X - HOOK_W[0];          // the jet's x when its hook meets the wire
  const give = 0.7 * k01(f, stopping, Math.max(4, dead - stopping), (t) => 1 - Math.pow(1 - t, 3));
  // the wire frays from "dead", parts on "snap" (0.3), then the halves whip back
  const snapK = f < snap ? 0.3 * k01(f, dead, Math.max(4, snap - dead), (t) => t * t) : Math.min(1, 0.3 + 0.7 * k01(f, snap, 22, (t) => 1 - Math.pow(1 - t, 2)));
  const parted = f >= snap;
  // free again, the jet rolls on and slows (it has lost most of its speed into the wire)
  const on = parted ? 5 * (1 - Math.exp(-(f - snap) / 45)) : 0;
  const x = f < stopping ? xc - (stopping - f) * 0.7 : xc + give + on;
  const jerk = -0.07 * pulse(f, dead, 10) - 0.03 * pulse(f, snap, 8);
  const shake = 0.08 * Math.sin(f * 2.3) * (pulse(f, dead, 8) + 0.6 * pulse(f, snap, 6));
  const hookAt: [number, number, number] = [Math.min(x, xc + give) + HOOK_W[0], DECK.wireY, 0];
  return (
    <DeckWorld f={f} X={0} deck={{ catchWire: WIRE, hookAt: f >= stopping ? hookAt : undefined, tied: 1, snap: f >= stopping ? snapK : 0, recoil: 0.35, wireLit: 0.35 + 0.65 * k01(f, dead, 6), hit: [dead, snap] }}
      overlay={<><IllTag /><SourceLine p={p} y={330} /><Flash k={0.6 * pulse(f, snap, 5)} /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-snap" />
      <Focus at={f < pounds - 30 ? A.wire!.look : A.tag!.look} range={14} />
      <group position={[0, 0, shake]}>
        <Jet f={f} x={x} hook={1} ghost={0.6} pitch={jerk} burn={0.3} hit={[stopping, dead]} wheelSpin={-x * 0.9} />
      </group>
      <Burst at={BREAK} a={f - snap} />
      {fig.strength && <FigLabel3D fig={fig.strength} caption="pounds the wire holds" at={[WIRE_X - 0.5, 6.5, -9.5]} start={holds} count={40} px={96} color={TECH.amber} />}
      <Label3D at={BREAK} offset={[0.8, 2.0, -0.6]} text="SNAPS" sub="stopped dead" start={pounds} px={64} color="#ff4a3d" dot={0.14} />
    </DeckWorld>
  );
};
export default Snap;
