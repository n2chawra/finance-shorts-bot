// Singer: "Isaac Singer sold machines tying this knot for {fact1}, when the average American earned {fact2} a year,"
// A sewing-machine shop of the 1850s at night. "Isaac": the gas sconces come up on a black machine on its iron treadle
// stand. "Singer": a SINGER sign swings on its bracket over the shop window; "sold": the camera moves to the price tag on a
// string at the machine's corner as it flips round. "for": the price (params.fig.price) counts up on it. "knot": the
// treadle rocks, the flywheel turns and the needle bobs on the blue cloth. "when": a short stack of gold coins rises on
// the counter beside it: the price in coins. "average": the camera slides to the pay ledger open on the counter.
// "earned": a year's wage (params.fig.pay) writes onto its page. "year": beside it a stack of coins for the wage rises,
// towering over the price stack (heights from the two figures).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, canvasTexture, FigLabel3D, Focus, mat, type CamAnchor, type V3 } from "../../three/index";
import { OldMachine } from "../../three/Sewing";
import { Box, camKeys, Coins, COUNTER_Y, k01, ShopStage } from "./props";

type Params = { fig?: { price?: string; pay?: string } };

/** the tag hangs off the end of the machine's arm, beside its pillar */
const TAG: V3 = [0.31, 0.86, 0.06];
const LEDGER: V3 = [0.82, COUNTER_Y + 0.07, 0.0];
const PRICE_COINS: V3 = [0.63, COUNTER_Y, 0.2];
const PAY_COINS: V3 = [0.98, COUNTER_Y, 0.24];
const A: Record<string, CamAnchor> = {
  shop: { look: [0.15, 1.25, 0], dir: [0.28, 0.2, 1], d: 2.4 },
  tag: { look: [0.1, 0.88, 0.05], dir: [0.2, 0.2, 1], d: 2.0 },
  // close enough that the $ tag on the machine (left) and the ledger with both coin stacks (right) are all big and legible
  ledger: { look: [0.6, COUNTER_Y - 0.02, 0.1], dir: [0.04, 0.38, 1], d: 2.9 },
};

/** The first number in a figure string ("$1,250" → 1250), for the coin stacks' heights; NaN if none. */
const num = (s: string): number => { const m = s.match(/(\d[\d,]*(?:\.\d+)?)/); return m ? parseFloat(m[1]!.replace(/,/g, "")) : NaN; };

const signTex = () => canvasTexture("v3022-singer-sign", 1024, 320, (g) => {
  g.fillStyle = "#151010"; g.fillRect(0, 0, 1024, 320);
  g.strokeStyle = "#c9a24a"; g.lineWidth = 14; g.strokeRect(22, 22, 980, 276);
  g.fillStyle = "#e2bd62"; g.font = "bold 190px serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("SINGER", 512, 172);
});
const pageTex = () => canvasTexture("v3022-ledger-page", 512, 640, (g) => {
  g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "rgba(120,90,60,0.35)"; g.lineWidth = 2;
  for (let y = 70; y < 640; y += 34) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); }
  g.strokeStyle = "rgba(160,50,40,0.5)"; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, 640); g.stroke();
});

const Singer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const price = fig.price ?? "", pay = fig.pay ?? "";
  const isaac = m.at("isaac", 9);
  const singer = m.at("singer", 16);
  const sold = m.at("sold", 24);
  const forw = m.at("for", 63);
  const knot = m.at("knot", 55);
  const when = m.at("when", 109);
  const average = m.at("average", 124);
  const earned = m.at("earned", 140);
  const year = m.at("year", 178);
  const lamps = k01(f, isaac - 2, 14);
  // "coin" (an event at 3.5 s, in the figure's words): a first coin drops onto the counter and spins flat; the rest stack on "when"
  const first = m.at("coin", 105);
  const drop = k01(f, first, 10, (t) => t * t);
  const settle = f >= first + 10 ? Math.exp(-(f - first - 10) / 8) * Math.sin((f - first - 10) / 2) : 0;
  // the sign swings when "Singer" is said and settles
  const since = Math.max(0, f - singer);
  const swing = f >= singer ? 0.28 * Math.sin(since / 4.5) * Math.exp(-since / 26) : 0;
  // the tag flips from its blank back to its face
  const flip = Math.PI * (1 - k01(f, sold, 12));
  const tagSwing = 0.08 * Math.sin(f / 11) + (f >= sold ? 0.2 * Math.sin((f - sold) / 4) * Math.exp(-(f - sold) / 18) : 0);
  // coin stacks: the price stack has 6 coins; the wage stack the same coins scaled by the two figures
  const ratio = num(pay) / num(price);
  const nPay = Number.isFinite(ratio) && ratio > 0 ? Math.max(7, Math.min(40, Math.round(6 * ratio))) : 18;
  const wood = mat("clay", "#6b4628", { roughness: 0.8 });
  return (
    <ShopStage f={f} lamps={lamps}>
      <Camera3D keys={camKeys(p, A, 32)} seed="v3022-singer" drift={0.006} />
      <Focus at={f < sold ? [0, 0.9, 0] : f < average ? TAG : [0.6, COUNTER_Y, 0.08]} range={f < average ? 0.6 : 0.9} />
      <OldMachine f={Math.max(0, f - knot)} />
      {/* the SINGER sign on its bracket over the window */}
      <group position={[-0.55, 2.55, -1.2]}>
        <mesh position={[0, 0.02, 0.2]} material={mat("glossy", "#1a1a1a")}><boxGeometry args={[0.03, 0.03, 0.42]} /></mesh>
        <group position={[0, 0, 0.36]} rotation={[swing, 0, 0]}>
          {[-0.28, 0.28].map((x) => <mesh key={x} position={[x, -0.07, 0]} material={mat("glossy", "#1a1a1a")}><cylinderGeometry args={[0.004, 0.004, 0.14, 6]} /></mesh>)}
          <mesh position={[0, -0.27, 0]} castShadow material={mat("clay", "#151010", { map: signTex(), roughness: 0.6 })}>
            <BevelGeometry args={[0.8, 0.25, 0.025]} radius={0.006} />
          </mesh>
        </group>
      </group>
      {/* the price tag on a string from the end of the machine's arm */}
      <group position={[TAG[0], 0.965, TAG[2]]} rotation={[0, 0, tagSwing]}>
        <mesh position={[0, -0.04, 0]} material={mat("clay", "#e8dcc0")}><cylinderGeometry args={[0.0015, 0.0015, 0.08, 6]} /></mesh>
        <group position={[0, -0.11, 0]} rotation={[0, flip, 0]}>
          <Box args={[0.22, 0.13, 0.003]} material={mat("clay", "#efe4c8", { roughness: 0.9 })} radius={0.002} />
          <FigLabel3D fig={price} at={[0, 0, 0.003]} face="front" height={0.066} start={sold + 8} count={0} plate={false} color="#3a2412" />
          {/* "for": a red ink line draws under the price */}
          <mesh position={[-0.08 + 0.08 * k01(f, forw, 10), -0.045, 0.0032]} scale={[Math.max(0.001, k01(f, forw, 10)), 1, 1]} material={mat("clay", "#b3261e", { roughness: 0.8 })}><boxGeometry args={[0.16, 0.006, 0.001]} /></mesh>
        </group>
      </group>
      {/* the counter: the price in coins, the open pay ledger, the wage in coins */}
      {f >= first && f < when + 2 && (
        <group position={[PRICE_COINS[0], COUNTER_Y + 0.25 * (1 - drop), PRICE_COINS[2]]} rotation={[0.35 * settle, f * 0.2 * (1 - drop) , 0.25 * settle]}>
          <Coins n={1} k={1} r={0.03} t={0.009} f={f} hit={[first + 10]} />
        </group>
      )}
      {f >= when + 2 && <Coins n={6} k={Math.max(1 / 6, k01(f, when, 12))} position={PRICE_COINS} r={0.03} t={0.009} f={f} hit={[year]} />}
      <group position={LEDGER} rotation={[0.45, 0, 0]}>
        <Box args={[0.36, 0.02, 0.26]} position={[0, -0.002, 0]} material={wood} radius={0.004} />
        {/* the slanted clerk's stand it rests on */}
        <Box args={[0.34, 0.11, 0.05]} position={[0, -0.06, -0.1]} material={wood} radius={0.006} />
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 0.087, 0.0095, 0]} rotation={[-Math.PI / 2, sx * 0.04, 0]} material={mat("clay", "#efe4c8", { map: pageTex(), roughness: 0.95 })}>
            <planeGeometry args={[0.17, 0.24]} />
          </mesh>
        ))}
        <group position={[0, 0.013, 0.01]}>
          <FigLabel3D fig={pay} at={[0, 0, 0]} face="up" height={0.095} start={earned} count={16} plate={false} color="#2a1a10" />
        </group>
      </group>
      <Coins n={nPay} k={k01(f, year - 4, 10, (t) => t)} position={PAY_COINS} r={0.03} t={0.009} seed={2} f={f} hit={[earned]} />
    </ShopStage>
  );
};
export default Singer;
