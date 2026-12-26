// Study-rule piece for the 3D kit (2026-12-25): from How Tech Works' study of "How a Plank Becomes an Airliner Wing"
// (rule tactile-foley-sync). Pure function of the frame (`f`, default the Sequence's; timing in studied6Geo.ts); it types
// no figures: labels come in as props from params. The sound itself is synthesized in Python: the beat's `sfx` entries put
// it on the same two words the piece moves on.
import React from "react";
import { useCurrentFrame } from "remotion";
import { add3, TECH, type V3 } from "./core";
import { Label3D } from "./Label3D";
import { seatPos, seatState } from "./studied6Geo";

export type SeatPart = {
  key: string;
  node: React.ReactNode;
  /** where it starts, and the seat it locks into */
  from: V3;
  to: V3;
  /** the spoken word (frame) it starts moving on: put a whoosh sfx on the same event */
  start: number;
  /** the spoken word (frame) it touches its seat on: put a thud, tick or pop sfx on the same event */
  at: number;
  /** its name beside the seat once it lands (from params) */
  label?: string;
  labelOffset?: V3;
};

/** Action-gated tactile sound sync (rule tactile-foley-sync): when the line says a part moves, slides, clicks or attaches
 * (a blade locks onto a hub, a panel slides into a rail, a rivet seats, a drawer slams shut), each part travels from
 * `from` and accelerates into its seat `to`, touching exactly on its contact word `at`; on that frame it squashes, rebounds
 * a hair, the whole piece jolts and a contact ring spreads from the seat, so the contact sound on the same word reads as
 * the part hitting home. Give the beat's `sfx` a whoosh on each `start` event and a thud, tick or pop on each `at` event
 * (the channel's own effects, channel.json sound.sfx): the motion and its sound start on the same frame. */
export const TactileSeat: React.FC<{
  parts: SeatPart[];
  settle?: number;
  ring?: boolean;
  color?: string;
  px?: number;
  f?: number;
}> = ({ parts, settle = 10, ring = true, color = TECH.cyan, px = 46, f }) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  const states = parts.map((p) => seatState(frame, p.start, p.at, settle));
  const jolt = states.reduce<V3>((a, s) => add3(a, s.jolt), [0, 0, 0]);
  return (
    <group position={jolt}>
      {parts.map((p, i) => {
        const s = states[i]!;
        const pos = seatPos(p.from, p.to, s.k);
        const dir: V3 = [p.to[0] - p.from[0], p.to[1] - p.from[1], p.to[2] - p.from[2]];
        const len = Math.hypot(...dir) || 1;
        // squash along the travel, a little bulge across it
        const sq = s.squash, bulge = 1 + (1 - sq) * 0.5;
        const scale: V3 = [Math.abs(dir[0]) / len > 0.6 ? sq : bulge, Math.abs(dir[1]) / len > 0.6 ? sq : bulge, Math.abs(dir[2]) / len > 0.6 ? sq : bulge];
        return (
          <group key={p.key}>
            <group position={pos} scale={scale}>{p.node}</group>
            {ring && s.ring.alpha > 0 && (
              <mesh position={p.to} rotation={[Math.PI / 2, 0, 0]} scale={0.2 + 0.9 * s.ring.r} userData={{ noClip: true, noFade: true }}>
                <ringGeometry args={[0.8, 1, 40]} />
                <meshBasicMaterial color={color} transparent opacity={s.ring.alpha} toneMapped={false} depthWrite={false} side={2} />
              </mesh>
            )}
            {p.label && <Label3D at={p.to} offset={p.labelOffset ?? [i % 2 ? -0.9 : 0.9, 0.5, 0]} align={!p.labelOffset && i % 2 ? "right" : "left"} text={p.label} start={p.at + 2} px={px} color={color} />}
          </group>
        );
      })}
    </group>
  );
};
