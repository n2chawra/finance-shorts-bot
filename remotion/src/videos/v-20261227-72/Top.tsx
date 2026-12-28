// Top: "{fact1} ऊपर पत्थर बैठा, फिर उतना ऊँचा मिट्टी का पहाड़? सब हटा दिया।"
// The top of the tower, the haul at the ramp's upper end against the open top course, a surveyor's board planted on
// the ramp's end with the tower's height painted on it (params.fig.height). "ऊपर": the lever men press down and the
// men behind push: the capstone slides off the sledge's deck over the ramp's end onto the top course. "बैठा": it
// settles with a thud and a puff of dust, the men step back. "पहाड़": the camera pulls back high over the east side: the
// whole long ramp, a hill of earth across the plain, is dug away from its top in a time-lapse. "हटा": the ramp is gone,
// the tower stands alone on the bare plain, its finial on top.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Plate } from "../../three/daylight/kailasaset";
import type { V3 } from "../../three/daylight/stage";
import {
  addV, camPath, CK, DECK, DONE, DustDrift, gp, HaulTeam, k01, kick, Labourer, LONG_L, mixV, onSledge, Plain, Puff, rampSlope,
  restHands, rw, TopBlock, shapeOf, SiteRamp, SiteWorld, SL, smooth, TOP, Vimana,
} from "./siteset";

type Params = { fig?: { height?: string } };

const Top: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const height = (p.beat.params as Params).fig?.height ?? "";
  const upar = m.at("ऊपर", 41);
  const bai = Math.max(m.at("बैठा", 57), upar + 10);
  const pah = Math.max(m.at("पहाड़", 105), bai + 20);
  const hata = Math.max(m.at("हटा", 121), pah + 10);
  // the ramp dug away from its top in a time-lapse: begun on "पहाड़", gone on "हटा"
  const gone = k01(f, pah - 2, hata - pah + 4);
  const S = shapeOf(LONG_L, TOP, gone);
  const A = rampSlope(shapeOf(LONG_L, TOP));
  const sx = LONG_L - SL.half - 0.9;
  // the capstone: from the deck over the ramp's end onto the top course
  const u = smooth(upar - 3, bai, f);
  const from = rw(S, onSledge(S, sx, A, [0, DECK, 0]));
  const seat: V3 = [0, TOP, 0];
  const pos = mixV(from, seat, u);
  const thud = kick(f, bai, 10);
  const stonePos: V3 = [pos[0], pos[1] + 0.35 * Math.sin(Math.PI * u) - 0.05 * thud, pos[2]];
  const tilt = -0.09 * Math.sin(Math.PI * u);
  const press = k01(f, upar - 6, 8) * (1 - k01(f, bai + 2, 10));
  const back = k01(f, bai + 2, 14);
  const team = f < pah + 2;
  const done = f >= hata;
  // the camera: close on the top; then high over the east side, the tower in front, the ramp behind it across the plain
  const cam = camPath(f, [
    CK(0, [-26, TOP + 8.5, 24], [-5, TOP + 2.4, -1.5], 42),
    CK(upar, [-21, TOP + 9, 25], [-2, TOP + 1.6, 0], 42, Math.max(10, bai - upar + 8)),
    CK(bai + 6, [140, 130, 22], [-110, 5, 0], 50, Math.max(24, pah - bai + 4)),
  ], 18, 0, end);
  const shake = thud * 0.06;
  const pose = { ...cam, pos: [cam.pos[0], cam.pos[1] + shake * 0.2, cam.pos[2]] as V3 };
  const board = gp(S, LONG_L - 2.2, -5.6);
  // men behind the stone pushing as it goes, then stepping back
  const pushers = [-1.8, 1.8].map((z, i) => {
    const x = sx - SL.half - 0.8 - 1.2 * back;
    return { ft: gp(S, x, z), i };
  });
  return (
    <SiteWorld f={f} pose={pose} shadowBox={f < pah ? 9 : undefined} overlay={<SourceLine p={p} />}>
      <Plain huts={!done} />
      <Vimana built={done ? 1 : DONE} court={false} />
      {!done && (
        <group position={stonePos} rotation-z={tilt}>
          <TopBlock />
        </group>
      )}
      <Puff at={seat} f={f} hit={bai - 1} r={3.2} seed="tp" len={32} />
      <SiteRamp s={S}>
        {team && <HaulTeam s={S} at={sx} f={f} stone={false} levers={press} rows={6} eleX={null} men={false} />}
        {team && pushers.map((ps) => (
          <Labourer key={ps.i} feet={ps.ft} yaw={0} walk={back * 2} hands={[addV(ps.ft, [0.55, 1.2 - 0.3 * back, -0.2]), addV(ps.ft, [0.55, 1.15 - 0.3 * back, 0.2])]} lean={0.5 - 0.4 * back} crouch={0.3 - 0.2 * back} turban={ps.i ? "#c9a43a" : "#f2ede0"} />
        ))}
        {team && [3.4, 5.2].map((z, i) => {
          const ft = gp(S, LONG_L - 1.5 - i * 2.2, z);
          return <Labourer key={`w${i}`} feet={ft} yaw={Math.PI * 0.9} hands={restHands(ft, Math.PI * 0.9, 0.3 * kick(f, bai, 20))} lean={0.08} turban={i ? "#b8362b" : "#efe6cf"} />;
        })}
        {/* the surveyor's board on the ramp's end: the tower's height */}
        {gone < 0.02 && (
          <group>
            <mesh position={addV(board, [0, 2.1, 0])} castShadow><cylinderGeometry args={[0.12, 0.14, 4.4, 10]} /><meshStandardMaterial color="#6b4a2e" roughness={0.85} /></mesh>
            <Plate at={addV(board, [0, 3.6, 0.18])} ry={-0.58} w={4.6} text={height} f={f} hit={2} punch={upar} bg="#f4d24a" />
          </group>
        )}
        {/* the digging front: dust where the earth is being taken away */}
        {gone > 0.01 && gone < 0.99 && <DustDrift a={[LONG_L * (1 - gone) + 10, 0, -30]} b={[LONG_L * (1 - gone) - 10, 0, 30]} t={f} k={1} n={10} size={22} seed="tdg" />}
      </SiteRamp>
    </SiteWorld>
  );
};
export default Top;
