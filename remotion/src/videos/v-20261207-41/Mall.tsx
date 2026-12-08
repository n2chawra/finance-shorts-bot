// Mall (3D, portrait, archive-rebuild's warm chalk 3D): the Mindbender coaster in West Edmonton Mall's glass-roofed
// atrium. One world, six modes (params.mode):
//   hook   wide on the loop and the drop, a three-car train diving down it, push to the rear car whose wheel set
//          glows amber, the car twitches off the line of the rail with sparks;
//   loose  under the rear car on the exit straight: the wheel set rattles, drops off and tumbles away;
//   swing  the bare corner lifts off the rail, the car slews and swings out over the atrium, shoppers look up;
//   fail   silence, the car closes on a pillar, a flash and dust (the picture dips before contact), far wide;
//   toll   the atrium after hours: the stopped train, emergency lights, rescuers with lamps, the barrier;
//   loop   the ride closed, the lights come up, a train rolls to the top of the drop: the hook's first framing.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import {
  Camera3D, carLocal, carOffTrack, CoasterCar, CoasterTrack, coasterCurve, coasterPose, COASTER, Crowd3D, cue, Debris, DisasterStage, Focus, glow,
  MallAtrium, Rescuers, Smoke, type CamKey, type V3,
} from "../../three/index";
import { HonestyTag } from "../../disaster/index";
import { AMBER, Chip, figOf, INK, kitClock, moments, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };

// The track: a drop from the station level, one vertical loop (drifting in z so it exits beside its entry), the exit straight.
const C0: V3 = [1.5, 3.0, 0];
const R = 2.0;
const loopPts: V3[] = [-90, -30, 30, 90, 150, 210, 270].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  return [C0[0] + R * Math.cos(a), C0[1] + R * Math.sin(a), 0.1 + i * 0.13] as V3;
});
export const TRACK: V3[] = [[-8.5, 5.6, 0], [-6.5, 5.5, 0], [-4.6, 4.6, 0], [-2.8, 1.4, 0], [-0.6, 0.85, 0.02], ...loopPts, [4.0, 0.95, 0.95], [6.6, 1.5, 1.0], [9.0, 2.6, 1.0]];
const PILLAR: [number, number] = [5.1, 2.6];
const LIVERY = { body: "#2c5fb0", stripe: "#f2c230", seat: "#23262b" };
const STORY_CAR = 2; // the rear car of three
const PART = 3; // its rear wheel set on the side toward the camera

const Mall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const clock = kitClock(p, useCurrentFrame());
  const curve = useMemo(() => coasterCurve(TRACK), []);
  const gap = (COASTER.carL + 0.1) / curve.getLength();

  // where the train's lead car is (u along the track) at story frame f
  const leadAt = (f: number): number => {
    if (mode === "hook") return 0.075 + 0.11 * cue(f, 0, end, (x) => x * x);
    if (mode === "loop") return 0.012 + 0.05 * cue(f, e("cars"), Math.max(12, end - e("cars")), (x) => x * x);
    if (mode === "loose") return 0.855 + 0.012 * (f / end);
    return 0.875;
  };
  const poseOf = (f: number, i: number) => coasterPose(curve, leadAt(f) - i * gap);
  const story = poseOf(t, STORY_CAR);
  const storyAt = (f: number): V3 => { const q = poseOf(f, STORY_CAR).pos; return [q.x, q.y, q.z]; };
  const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  // the story car's state
  let hot = 0, loose = 0, drop = 0, swing = 0, lift = 0, slide = 0, twitch = 0, lights = 1, blowAt = -1, dip = 0;
  let keys: CamKey[];
  const WIDE: { pos: V3; look: V3 } = { pos: [-4.4, 6.0, 7.6], look: [-6.0, 5.0, 0] };
  if (mode === "hook") {
    hot = 0.72 + 0.1 * cue(t, e("swung"), 8);
    twitch = cue(t, e("swung"), 5) * 0.12 * Math.sin((t - e("swung")) / 2.2) * (t < e("swung") + 30 ? 1 : 0.3) + 0.05 * cue(t, e("track"), 4);
    blowAt = e("track");
    const mi = e("coaster"), sw = e("swung"), tr = e("track");
    keys = [
      { f: 0, ...WIDE, fov: 50 },
      { f: Math.max(1, mi - 2), pos: [-4.5, 5.9, 7.3], look: [-5.9, 4.9, 0], fov: 50 },
      { f: mi + 14, pos: add(storyAt(mi + 14), [1.6, 0.9, 4.6]), look: storyAt(mi + 14), fov: 46 },
      { f: Math.max(mi + 15, sw - 2), pos: add(storyAt(sw - 2), [1.6, 0.9, 4.6]), look: storyAt(sw - 2), fov: 46 },
      { f: sw + 12, pos: add(storyAt(sw + 12), [0.9, 0.35, 2.3]), look: storyAt(sw + 12), fov: 44 },
      { f: Math.max(sw + 13, tr - 2), pos: add(storyAt(tr - 2), [0.9, 0.35, 2.3]), look: storyAt(tr - 2), fov: 44 },
      { f: tr + 14, pos: add(storyAt(tr + 14), [1.5, 0.8, 4.2]), look: storyAt(tr + 14), fov: 46 },
      { f: end + 10, pos: add(storyAt(end + 10), [1.5, 0.8, 4.2]), look: storyAt(end + 10), fov: 46 },
    ];
  } else if (mode === "loose") {
    hot = 0.75 + 0.25 * cue(t, e("lost"), 6);
    loose = cue(t, 0, 10);
    drop = cue(t, e("lost"), 40, (x) => x * x);
    blowAt = e("lost");
    const lo = e("lost"), wh = e("wheels");
    const ws = (f: number): V3 => { const q = poseOf(f, STORY_CAR); return carLocal(q.pos, q.quat, [-COASTER.carL * 0.3, 0.05, COASTER.gauge / 2]); };
    keys = [
      { f: 0, pos: add(ws(0), [1.3, 0.35, 2.4]), look: add(ws(0), [-0.15, 0.05, 0]), fov: 44 },
      { f: Math.max(1, lo - 2), pos: add(ws(lo - 2), [1.1, 0.25, 2.0]), look: add(ws(lo - 2), [-0.15, 0, 0]), fov: 44 },
      { f: lo + 12, pos: add(ws(lo + 12), [0.8, 0.0, 1.35]), look: add(ws(lo + 12), [-0.3, -0.35, 0.1]), fov: 42 },
      { f: Math.max(lo + 13, wh - 2), pos: add(ws(wh - 2), [0.85, 0.0, 1.4]), look: add(ws(wh - 2), [-0.4, -0.5, 0.1]), fov: 42 },
      { f: wh + 16, pos: add(ws(wh + 16), [1.5, 0.45, 2.8]), look: add(ws(wh + 16), [-0.2, -0.1, 0]), fov: 44 },
      { f: end + 10, pos: add(ws(end + 10), [1.55, 0.45, 2.9]), look: add(ws(end + 10), [-0.2, -0.1, 0]), fov: 44 },
    ];
  } else if (mode === "swing") {
    drop = 1;
    lift = cue(t, e("grip"), 10) * 0.18;
    slide = cue(t, e("track"), 14) * 0.25;
    swing = cue(t, e("grip") + 4, 18) * 0.4 + cue(t, e("swung") - 6, 16) * 0.8;
    blowAt = e("track");
    const c = storyAt(0);
    const gr = e("grip"), sw = e("swung");
    keys = [
      { f: 0, pos: add(c, [1.4, 0.6, 3.2]), look: c, fov: 46 },
      { f: Math.max(1, gr - 2), pos: add(c, [1.3, 0.6, 3.0]), look: c, fov: 46 },
      { f: gr + 12, pos: add(c, [0.7, 0.4, 2.1]), look: add(c, [-0.35, 0.05, 0.25]), fov: 44 },
      { f: Math.max(gr + 13, sw - 4), pos: add(c, [0.8, 0.45, 2.2]), look: add(c, [-0.35, 0.05, 0.35]), fov: 44 },
      { f: sw + 14, pos: add(c, [1.2, 3.0, 2.6]), look: add(c, [-0.2, -0.2, 0.6]), fov: 48 },
      { f: end + 10, pos: add(c, [1.25, 3.1, 2.7]), look: add(c, [-0.2, -0.2, 0.6]), fov: 48 },
    ];
  } else if (mode === "fail") {
    drop = 1; lift = 0.18; slide = 0.25; swing = 1.2;
    const h = e("hit"), km = e("kilometres");
    blowAt = h;
    dip = t >= h ? 1 - cue(t, h + 4, 14) : 0;
    const pil: V3 = [PILLAR[0], 1.2, PILLAR[1]];
    keys = [
      { f: 0, pos: [2.4, 2.0, 6.6], look: [4.6, 1.1, 1.9], fov: 46 },
      { f: Math.max(1, h - 2), pos: [2.6, 1.9, 6.2], look: [4.8, 1.0, 2.1], fov: 46 },
      { f: h + 10, pos: add(pil, [-1.5, 0.3, 2.3]), look: add(pil, [-0.2, -0.3, -0.4]), fov: 44 },
      { f: Math.max(h + 11, km - 2), pos: add(pil, [-1.6, 0.35, 2.4]), look: add(pil, [-0.2, -0.3, -0.4]), fov: 44 },
      { f: km + 16, pos: [1.6, 3.2, 8.8], look: [4.6, 1.0, 1.8], fov: 48 },
      { f: end + 10, pos: [1.5, 3.25, 9.0], look: [4.6, 1.0, 1.8], fov: 48 },
    ];
  } else if (mode === "toll") {
    drop = 1; lift = 0.18; slide = 0.25; swing = 1.2;
    lights = 0.25;
    const k = e("killed"), hu = e("hurt");
    keys = [
      { f: 0, pos: [1.5, 3.4, 13.5], look: [3.6, 2.0, 0.8], fov: 50 },
      { f: Math.max(1, k - 2), pos: [1.7, 3.2, 13.0], look: [3.8, 1.9, 1.0], fov: 50 },
      { f: k + 16, pos: [4.2, 1.7, 8.4], look: [4.8, 0.9, 2.6], fov: 46 },
      { f: Math.max(k + 17, hu - 2), pos: [4.3, 1.7, 8.2], look: [4.9, 0.9, 2.6], fov: 46 },
      { f: hu + 14, pos: [4.6, 1.3, 6.3], look: [5.0, 0.8, 2.8], fov: 44 },
      { f: end + 10, pos: [4.6, 1.3, 6.2], look: [5.0, 0.8, 2.8], fov: 44 },
    ];
  } else {
    // loop: closed and dim, then the lights come up and a train rolls to the drop; ends on the hook's first framing
    lights = 0.3 + 0.7 * cue(t, e("trains"), 14);
    const tr = e("trains");
    keys = [
      { f: 0, pos: [-0.4, 3.6, 14.2], look: [-0.2, 3.0, 0], fov: 50 },
      { f: Math.max(1, tr - 2), pos: [-0.6, 3.7, 14.4], look: [-0.4, 3.0, 0], fov: 50 },
      { f: tr + 16, pos: [-4.2, 5.6, 9.0], look: [-6.2, 5.0, 0], fov: 46 },
      { f: Math.max(tr + 17, end - 22), pos: [-4.0, 5.5, 9.4], look: [-6.0, 5.0, 0], fov: 46 },
      { f: end, ...WIDE, fov: 50 },
      { f: end + 10, ...WIDE, fov: 50 },
    ];
  }

  // the story car's world transform: on the track, or swung off it about its front
  const offTrack = mode === "swing" || mode === "fail" || mode === "toll" || twitch !== 0;
  const toPillar: V3 = [PILLAR[0] - 0.15, 0.75, PILLAR[1] - 0.55];
  const car = offTrack
    ? carOffTrack(story, { yaw: swing + twitch, roll: -lift * 1.4, lift, slide, to: mode === "fail" || mode === "toll" ? toPillar : undefined,
        k: mode === "toll" ? 1 : mode === "fail" ? cue(t, 0, Math.max(6, e("hit")), (x) => x * x) : 0 })
    : { pos: story.pos, quat: story.quat };
  const carPos = car.pos, carQ = car.quat;
  const wheelAt: V3 = carLocal(carPos, carQ, [-COASTER.carL * 0.3, -0.05, COASTER.gauge / 2]);
  const debrisK = blowAt >= 0 && t >= blowAt ? Math.min(1, (t - blowAt) / 45) : 0;
  const silent = mode === "fail" ? 0.3 * cue(t, 0, 6) * (1 - cue(t, e("hit"), 6)) : 0;
  const speedK = mode === "fail" ? cue(t, e("pillar"), Math.max(6, e("kilometres") - 12 - e("pillar"))) : 0;
  const speed = figOf(p, "speed");
  const flash = (ph: number) => 0.5 + 0.5 * Math.sin(t / 3 + ph);

  return (
    <DisasterStage look="chalk" dof={0.45} shadowBox={14} light={0.55 + 0.45 * lights}
      backdrop={{ top: "#3a3026", bottom: "#17130f" }} fog={{ color: "#2a231b", near: 16, far: 46 }} vignette={0.5} bloom={0.55}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          {mode === "toll" && <AbsoluteFill style={{ background: "radial-gradient(circle at 55% 62%, rgba(10,8,20,0.15), rgba(10,8,20,0.6) 70%)" }} />}
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="JUNE · WEST EDMONTON MALL" top={300} size={44} />}
          {mode === "hook" && <Chip t={t} at={Math.min(e("Mindbender"), 6)} text="MINDBENDER" top={390} size={58} color={AMBER} border={AMBER} />}
          {mode === "hook" && t >= e("swung") && <Chip t={t} at={e("swung")} text="REAR WHEEL SET" top={760} size={46} color={AMBER} border={AMBER} />}
          {mode === "loose" && <Chip t={t} at={0} text="WHEEL SET · UNDER THE CAR" top={300} size={46} color={AMBER} border={AMBER} />}
          {mode === "loose" && t >= e("wheels") && <StampHtml t={t} at={e("wheels")} text="WHEELS GONE" x={90} y={430} size={84} />}
          {mode === "swing" && <Chip t={t} at={e("gone")} text="NO WHEELS · NO GRIP" top={300} size={48} color={RED} border={RED} />}
          {mode === "swing" && t >= e("swung") && <StampHtml t={t} at={e("swung")} text="OFF THE TRACK" x={90} y={420} size={80} />}
          {mode === "fail" && <Readout x={70} y={300} label="ABOUT · KM/H" k={cue(t, e("pillar") - 8, 6)} value={countText(speed, speedK)} color={RED} t={t} hit={e("kilometres")} />}
          {mode === "fail" && <Chip t={t} at={e("pillar")} text="MALL PILLAR" top={560} size={48} color={INK} border={RED} />}
          {mode === "toll" && <Readout x={70} y={300} label="RIDERS KILLED" k={cue(t, e("killed") - 6, 6)} value={countText(figOf(p, "killed"), 1)} color={RED} t={t} hit={e("killed")} />}
          {mode === "toll" && <Readout x={70} y={560} label="BADLY HURT" k={cue(t, e("badly") - 6, 6)} value={countText(figOf(p, "hurt"), 1)} color={AMBER} t={t} hit={e("hurt")} />}
          {mode === "loop" && t < e("trains") + 10 && <StampHtml t={t} at={Math.min(e("Mindbender"), e("closed"))} text="RIDE CLOSED" x={110} y={430} size={84} color={AMBER} rot={-5 + 3 * Math.sin(t / 6)} />}
          {mode === "loop" && t >= e("trains") && <Chip t={t} at={e("trains")} text="TRAINS REBUILT" top={430} size={50} color={INK} border={AMBER} />}
          {silent > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${silent})` }} />}
          {dip > 0 && <AbsoluteFill style={{ background: `rgba(236,226,206,${0.9 * dip * cue(t, e("hit"), 2)})` }} />}
        </AbsoluteFill>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={mode === "hook" && t < e("coaster") ? [-6.0, 5.0, 0] : [carPos.x, carPos.y, carPos.z]} range={6} />
      <ambientLight intensity={0.35 + 0.35 * lights} color="#ffe6c4" />
      <directionalLight position={[4, 14, 8]} intensity={0.6 + 0.7 * lights} color="#fff1d8" castShadow />
      <pointLight position={[0, 7.5, 3]} intensity={18 * lights} distance={22} color="#ffd9a0" />
      <MallAtrium size={[26, 16, 9]} pillars={[PILLAR, [-10.5, 1.5], [9.5, -2.5], [-3.5, -4.5]]} lights={lights} seed="wem" />
      <CoasterTrack points={TRACK} color="#d0352b" />
      {[0, 1, 2].map((i) => {
        if (i === STORY_CAR) return null;
        const q = poseOf(t, i);
        return <CoasterCar key={i} position={q.pos} quaternion={q.quat} livery={LIVERY} part={PART} t={t} />;
      })}
      <CoasterCar position={carPos} quaternion={carQ} livery={LIVERY} part={PART} hot={hot} loose={loose} drop={drop} t={t} />
      {drop >= 1 && mode === "swing" && <mesh position={wheelAt} material={glow(RED, 0.6 + 0.4 * cue(t, e("gone"), 6))}><sphereGeometry args={[0.07, 12, 10]} /></mesh>}
      {blowAt >= 0 && t >= blowAt && mode !== "fail" && <Debris at={wheelAt} spread={0.15} dir={[-1, -0.4, 0.4]} speed={1.6} size={0.025} count={26} progress={debrisK} seed={`mb-${mode}`} />}
      {mode === "fail" && t >= e("hit") && <Debris at={[PILLAR[0] - 0.3, 1.0, PILLAR[1] - 0.4]} spread={0.4} dir={[-0.4, 0.6, 0.6]} speed={2.0} size={0.04} count={34} progress={debrisK} seed="mb-hit" kind="concrete" />}
      {(mode === "fail" && t >= e("hit")) || mode === "toll" ? <Smoke frame={t} at={[PILLAR[0] - 0.2, 0.3, PILLAR[1] - 0.3]} count={18} width={1.6} height={2.2} life={90} color="#b7aa94" opacity={0.7} seed="mb-dust" /> : null}
      <Crowd3D count={mode === "toll" ? 0 : 34} area={[10, 2.2]} position={[2.5, 0, -2.6]} height={0.42} seed="wem-crowd"
        mood={mode === "swing" ? "lookUp" : "stand"} scatterAt={mode === "swing" ? clock(e("swung")) : mode === "fail" ? clock(0) : undefined} from={[3.5, 0, -0.6]} scatterDist={1.6}
        goneAt={mode === "fail" ? clock(e("hit")) : undefined} />
      {mode === "toll" && (
        <group>
          <Rescuers spots={[[4.3, 0, 3.4], [5.6, 0, 3.5], [4.9, 0, 4.1]]} height={0.42} enterAt={clock(e("killed"))} enterFrom={-2.5} />
          {[[3.2, 4.6], [6.8, 4.6]].map(([x, z], i) => (
            <mesh key={i} position={[x!, 0.25, z!]} material={glow(i ? "#3f7bff" : RED, 0.4 + 0.6 * flash(i * 3))}><sphereGeometry args={[0.1, 12, 10]} /></mesh>
          ))}
          {[3.0, 4.0, 5.0, 6.0, 7.0].map((x) => <mesh key={x} position={[x, 0.3, 5.2]} material={glow("#c9a24a", 0.4)}><cylinderGeometry args={[0.03, 0.03, 0.6, 8]} /></mesh>)}
          <mesh position={[5.0, 0.52, 5.2]} material={glow(AMBER, 0.7)}><boxGeometry args={[4.0, 0.06, 0.02]} /></mesh>
          <pointLight position={[3.2, 0.6, 4.6]} intensity={4 * flash(0)} distance={6} color="#ff5040" />
          <pointLight position={[6.8, 0.6, 4.6]} intensity={4 * flash(3)} distance={6} color="#4a7bff" />
        </group>
      )}
    </DisasterStage>
  );
};
export default Mall;
