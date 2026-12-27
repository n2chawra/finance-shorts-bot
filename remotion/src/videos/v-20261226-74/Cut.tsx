// Cut: "तो कटर इसकी प्लेटें काटते हैं, और चरखियाँ टुकड़े रेत पर खींच लेती हैं।"
// The same low-tide afternoon, opening on the walk's last framing (high off the port bow) and gliding in close on the
// bow plating by "कटर": a cutter on the mud runs his gas torch up a kerf through the shell plating just aft of the
// anchors, another works across the forecastle deck; orange flame, sparks spraying onto the mud, smoke. "प्लेटें": the
// kerf meets the cut above and the whole stem comes free: it slides a metre and a half forward and leans, and through
// the gap the cut face shows the bow's frames and decks, its edge glowing. "चरखियाँ": high over the ship's forward deck,
// looking up the beach: the shore winch at the top of the plot turns its drum, its wire lifting off the mud and
// snapping straight to a padeye high on the stem. "टुकड़े": the wire pulls the stem over: the cut section topples
// forward and slams onto the mud, clods and a brown cloud bursting up. "खींच": pulling back high and wide, the wire
// drags the piece up the mud toward the winch and the plate stacks, a ridge of mud ahead of it and a wet furrow behind,
// torches burning on the other ships along the beach.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { AlangBeach, beachY, CutSparks, PlateStack, ShoreWinch, Worker } from "../../three/daylight/alangbeach";
import { AS_TOP, hullW, stemX } from "../../three/daylight/alangship";
import { AlangWorld, BK, camPath, heroPoint, heroPose, HeroShip, hullPoint, LOW, MudPlough, RUN, st, TideGauge } from "./beachset";
import {
  BowChunk, CHUNK_EYE, chunkPoint, CUT_FROM, CUT_WINCH, easeIO, fairlead, Furrow, Gang, gangFor, GasCylinder, KerfLine, MudBurst, Rope, smooth,
  WALK_END, WALK_SUN, XK, type ChunkState,
} from "./cutset";

const TIDE = 0.04;
const HALF_PI = Math.PI / 2;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const onGround = (p: V3, dy = 0): V3 => [p[0], beachY(p[0], p[2]) + dy, p[2]];

const Cut: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const at = (w: string, frac: number) => m.at(w, Math.round(frac * end));
  const kater = at("कटर", 0.07);
  const plate = Math.max(at("प्लेटें", 0.22), kater + 14);
  const charkh = Math.max(at("चरखियाँ", 0.5), plate + 16);
  const tukde = Math.max(at("टुकड़े", 0.58), charkh + 10);
  const FALL = 22;
  const land = tukde + FALL;
  const kheench = Math.max(at("खींच", 0.8), land + 2);
  const ship = heroPose(RUN.beached, LOW);

  // ---- the bow piece: cut free, leaning, pulled over, dragged ----
  const free = f >= plate;
  const sl = easeIO((f - plate) / 14);
  let tip = 0.06 * sl + 0.06 * smooth(charkh + 4, tukde, f);
  if (f >= tukde) {
    const u = Math.min(1, (f - tukde) / FALL);
    tip = 0.12 + (HALF_PI - 0.12) * u * u;
    if (f > land) tip = HALF_PI - 0.05 * Math.sin(Math.min(1, (f - land) / 9) * Math.PI) * Math.exp(-(f - land) / 12);
  }
  const du = Math.max(0, (f - kheench) / Math.max(30, end - kheench + 24));
  const drag = 17 * Math.pow(Math.min(1, du), 1.15);
  const s: ChunkState = { slide: 1.4 * sl, tip, drag, side: 2.4 * Math.min(1, du) };
  const lying: ChunkState = { slide: 1.4, tip: HALF_PI, drag: 0, side: 0 };

  // ---- the cutters ----
  // the torches are already burning as the camera arrives; on "कटर" they flare to full
  const cutK = (0.45 + 0.55 * smooth(kater - 3, kater + 3, f)) * (1 - smooth(plate + 6, plate + 18, f));
  const yTip = 1.25 + 1.35 * smooth(kater, plate - 1, f);
  const tipMud = hullPoint(XK + 0.05, yTip, 1, ship, 0.02);
  const nMud = unit(sub(hullPoint(XK + 0.05, yTip, 1, ship, 1), tipMud));
  const feetMud0 = onGround(hullPoint(XK - 0.5, 1.0, 1, ship, 1.0), -0.05);
  // after the cut he steps back aft along the hull, out of the way
  const back = smooth(plate + 8, plate + 30, f) * 4.5;
  const feetMud: V3 = onGround([feetMud0[0] + 0.8 * (back / 4.5), 0, feetMud0[2] + back], -0.05);
  const wDeck = hullW(XK, AS_TOP - 0.05) - 0.4;
  const zTip = 3.2 - 5.2 * smooth(kater, plate - 1, f);
  const tipDeck = heroPoint([XK + 0.03, AS_TOP + 0.04, zTip], ship);
  const feetDeck = heroPoint([XK - 1.35, AS_TOP, zTip + 0.4], ship);
  const kerfLow: V3[] = Array.from({ length: 9 }, (_, i) => hullPoint(XK + 0.05, 1.2 + (yTip - 1.2) * (i / 8), 1, ship, 0.025));
  const kerfHigh: V3[] = Array.from({ length: 14 }, (_, i) => hullPoint(XK + 0.05, 2.6 + (AS_TOP - 2.65) * (i / 13), 1, ship, 0.025));
  const deckDone: V3[] = Array.from({ length: 6 }, (_, i) => heroPoint([XK + 0.03, AS_TOP + 0.04, -2 - (wDeck - 2) * (i / 5)], ship));
  const deckFresh: V3[] = Array.from({ length: 7 }, (_, i) => heroPoint([XK + 0.03, AS_TOP + 0.04, wDeck - (wDeck - zTip) * (i / 6)], ship));
  const cylAt = onGround(hullPoint(XK - 4.5, 1, 1, ship, 3.2));

  // ---- the winch and its wire ----
  const charkK = smooth(charkh - 2, charkh + 12, f);
  const turn = Math.max(0, f - charkh) * 0.16 + Math.max(0, f - kheench) * 0.1;
  const eye = chunkPoint(CHUNK_EYE, free ? s : { slide: 0, tip: 0, drag: 0, side: 0 }, ship);
  const fl = fairlead(CUT_WINCH);
  // where the piece lies on the mud, for the burst, the furrow and the mud it pushes
  const lyingPts = [2, 7, 12, 17].map((y) => onGround(chunkPoint([stemX(y), y, 0], { ...lying, drag: 0 }, ship)));
  const centre0 = chunkPoint([89, 9, 0], lying, ship);
  const centre = chunkPoint([89, 9, 0], s, ship);
  const front = onGround(chunkPoint([stemX(AS_TOP), AS_TOP, 0], s, ship));
  const dragging = f > kheench ? smooth(kheench, kheench + 6, f) * (1 - 0.4 * Math.min(1, du)) : 0;

  // ---- the camera: in close on the plating, back a little as it comes free, over the forward deck, then wide ----
  const K = hullPoint(XK, 2.6, 1, ship, 0);
  const pose = camPath(f, [
    { at: 0, pos: WALK_END.pos.map((v) => v * 0.1) as V3, look: WALK_END.look.map((v) => v * 0.1) as V3, fov: WALK_END.fov },
    BK(0, add(K, [6.2, 0.9, -5.6]), add(K, [-0.2, 0.7, 0.4]), 32, Math.max(10, Math.min(16, kater + 2))),
    BK(plate - 2, add(K, [30, 12, -24]), add(K, [-2, 7, 2]), 42, 20),
    BK(charkh - 3, [6, 60, -80], [4, 0, -150], 40, 18),
    BK(tukde, [8, 57, -86], [4, 1, -153], 40, 30),
    BK(kheench - 2, [44, 78, -54], [4, 0, -158], 46, Math.max(20, end - kheench)),
  ], 20, 0.03, end);
  // a small jolt in the camera when the piece slams down
  const jolt = f > land && f < land + 10 ? Math.sin((f - land) * 2.2) * 0.012 * (1 - (f - land) / 10) : 0;
  const shot = { ...pose, pos: [pose.pos[0], pose.pos[1] + jolt, pose.pos[2]] as V3 };
  const close = f < charkh - 3;
  const focus = close ? st(add(K, [0, 1, 0])) : null;

  return (
    <AlangWorld f={f} pose={shot} sun={WALK_SUN} focus={focus} bokeh={close ? 4 : 3}>
      <AlangBeach t={f + 1040} tide={TIDE} cutting={1} />
      <HeroShip pose={ship} rust={0.55} cutFrom={free ? CUT_FROM : 0} cutGlow={free ? 1 - 0.5 * smooth(plate + 20, end, f) : 0} />
      {free && <BowChunk pose={ship} s={s} />}
      {/* a warm work light hung inside the cut-off bow, so its frames and decks read from above */}
      {free && <pointLight position={[centre[0], centre[1] + 2, centre[2]]} color="#ffc890" intensity={90} distance={0} decay={2} />}
      <TideGauge t={f} lit={0.08} query={0.4} />
      <Gang men={gangFor(-1000)} f={f} />

      {/* the kerfs: the old cut up the plating and across the deck (burnt), the fresh cut glowing behind the torches */}
      {!free && <KerfLine pts={kerfHigh} hot={-1} r={0.05} />}
      {!free && <KerfLine pts={kerfLow} hot={1} r={0.055} />}
      {!free && <KerfLine pts={deckDone} hot={-1} r={0.05} />}
      {!free && <KerfLine pts={deckFresh} hot={1} r={0.055} />}
      {/* the cutter on the mud, his hoses and cylinders; the cutter on the forecastle deck */}
      <Worker feet={feetMud} pose={cutK > 0.05 ? "cut" : back > 0.2 && back < 4.4 ? "walk" : "stand"} tip={cutK > 0.05 ? tipMud : undefined} yaw={back > 0.2 && back < 4.4 ? 0.15 : Math.PI + 0.4} t={f} shirt="#3f5f8a" helmet="#f1c21b" />
      <group position={cylAt}><GasCylinder kind="oxy" /></group>
      <group position={[cylAt[0] + 0.35, cylAt[1], cylAt[2] + 0.1]}><GasCylinder kind="lpg" /></group>
      <Rope a={[cylAt[0], cylAt[1] + 1.3, cylAt[2]]} b={cutK > 0.05 ? tipMud : add(feetMud, [0.2, 0.9, 0])} taut={0} r={0.025} color="#a8261d" />
      <Rope a={[cylAt[0] + 0.35, cylAt[1] + 0.8, cylAt[2] + 0.1]} b={cutK > 0.05 ? tipMud : add(feetMud, [0.25, 0.9, 0])} taut={0} r={0.025} color="#2f6b34" />
      <Worker feet={feetDeck} pose={cutK > 0.05 ? "cut" : "stand"} tip={cutK > 0.05 ? tipDeck : undefined} yaw={-Math.PI / 2} t={f} shirt="#8a3b2a" helmet="#ece9e0" />
      <CutSparks tip={tipMud} normal={nMud} ground={beachY(tipMud[0], tipMud[2])} t={f} on={cutK} seed="cm" n={54} />
      <CutSparks tip={tipDeck} normal={[0, 0.3, -1]} ground={tipDeck[1] - 0.05} t={f + 9} on={cutK} seed="cd" n={40} />

      {/* the shore winch at the top of the plot, its wire to the padeye on the stem: slack on the mud, then straight */}
      <ShoreWinch at={CUT_WINCH} turn={turn} />
      <Rope a={fl} b={eye} taut={charkK} r={0.07} t={f} />
      <PlateStack at={[-4, beachY(-4, -182), -182]} yaw={0.15} n={9} w={2.2} l={7} seed="cutst" />
      {/* the slam, the furrow, the mud pushed ahead of the dragged piece */}
      <MudBurst along={lyingPts} t={f} hit={land - 1} seed="slam" />
      {f > kheench && <Furrow from={[centre0[0], centre0[2]]} to={[centre[0], centre[2]]} w={8} />}
      <MudPlough at={front} t={f} k={0.55 * dragging} w={9} dir={[0, -1]} seed="drag" />
    </AlangWorld>
  );
};
export default Cut;
