/**
 * A test sheet for the physics kit (`flat/physics.tsx`), 1080×1920 over 450 frames: five countries rolled down one
 * hill (frames 0–269: the camera follows the leader, the scoreboard reorders live, the finish flashes, a country that
 * stops short gets a tag), then four countries balanced on a pin at their capital (frames 270–449). The tracks and
 * figures are Python's (`python -m renderer.physics.demo` writes fixtures/physics-demo.json). For checking the
 * pieces in stills; not part of any video:
 *   npx remotion still src/index.ts PhysicsSheet out.png --frame=150     (--frame=400 for the plates)
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import demo from "../fixtures/physics-demo.json";
import { Txt } from "../flat/kit";
import { FinishLine, Hill, Leaderboard, PinPlate, plateFrame, RollRace, StopTag, TipArrow, crossFrame, followCam, rollLens, type SimTrack } from "../flat/physics";

const roll = demo.roll.track as unknown as SimTrack;
const bal = demo.balance.track as unknown as SimTrack;
const F = demo.roll.figures as Record<string, string>;
const B = demo.balance.figures as Record<string, string>;

const RollPart: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.max(0, Math.min(roll.frames - 1, t - 20));
  const [cx, cy] = followCam(roll, f, { minX: 1.4, maxX: (roll.bottom ?? 6) + 1.2 });
  // framed close (owner, 2026-12-08: the kit's close, zoomed-in shots): the camera rides with the leader
  const lens = rollLens(250, cx, cy, 500, 1240);
  const crosses = roll.bodies.map((b) => crossFrame(roll, b)).filter((c) => c <= f);
  const flash = crosses.length ? Math.max(0, 1 - (f - Math.max(...crosses)) / 14) : 0;
  const figs = Object.fromEntries(roll.bodies.map((b) => [b.slug, F[`distance_${b.slug}`]!]));
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Hill track={roll} lens={lens} t={t} />
      <FinishLine track={roll} lens={lens} flash={flash} />
      <RollRace track={roll} f={f} lens={lens} focus={["Burundi", "France", "Chile", "Italy"]} />
      {roll.bodies.map((b) => <StopTag key={b.slug} body={b} f={f} lens={lens} text={F[`distance_${b.slug}`]!} />)}
      <Leaderboard track={roll} f={f} x={200} y={250} w={680} figs={figs} title="DOWNHILL" k={Math.min(1, t / 12)} />
    </svg>
  );
};

const BalancePart: React.FC<{ t: number }> = ({ t }) => {
  // one plate at a time, close: France, then Russia
  const one = t < 90 ? 0 : 1;
  const show = bal.bodies.filter((b) => b.name === (one ? "Russia" : "France"));
  const g = one ? t - 90 : t;
  const ff = Math.max(0, Math.min(bal.frames - 1, (g - 20) * 2));
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <rect width={1080} height={1920} fill="#26304f" />
      <Txt x={540} y={300} size={64} fill="#ffd84a">BALANCED?</Txt>
      {show.map((b) => {
        // a slight turn for France (it tips toward the viewer), so the tilt reads and the outline stays itself
        const az = one ? 0 : 20;
        const { cx, cy, s } = plateFrame(b, 1080, 1920, { az });
        const pinH = bal.pinHeight ?? 0.3;
        return (
          <g key={b.slug}>
            <ellipse cx={540} cy={cy + 40} rx={520} ry={170} fill="#33406a" />
            <PinPlate body={b} f={ff} cx={cx} cy={cy} s={s} pinH={pinH} az={az} k={Math.min(1, g / 10)} com={Math.max(0, (g - 10) / 10)} />
            <TipArrow body={b} cx={cx} cy={cy} s={s} pinH={pinH} az={az} len={0.5} k={Math.min(1, Math.max(0, (g - 50) / 10))} label={B[`dir_${b.slug}`]!.toUpperCase()} />
            <Txt x={540} y={520} size={60} fill="#ffffff">{`${b.label.toUpperCase()} · ${B[`offset_${b.slug}`]}`}</Txt>
          </g>
        );
      })}
    </svg>
  );
};

export const PhysicsSheet: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#7cc4ef" }}>
      {t < 270 ? <RollPart t={t} /> : <BalancePart t={t - 270} />}
    </AbsoluteFill>
  );
};
