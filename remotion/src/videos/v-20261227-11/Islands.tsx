// The priciest receipt: a whip south-east to the Caribbean, east of Puerto Rico. On "priciest" a long REFUND receipt
// flutters down from the top; on "receipt" it lands with a bump beside the islands; on "islands" the camera pushes in
// and St Thomas, St John and St Croix light up red and white; on "Denmark" they fill with Denmark's flag and a Danish
// flag runs up its pole on St Thomas, a little Danish ferry circling; on "America" the price prints on the long
// receipt, and Alaska's shorter receipt drops in beside it for scale.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Ring, Stamp } from "../../flat/life";
import { MapLabel, type Fill } from "../../flat/map";
import { MapStage, On, camOf, ease, figOf } from "./Atlas";
import { FLAGS, Ferry, LOOKS, Pole, Receipt } from "./props";

const VI = "U.S. Virgin Is.";

const Islands: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p);
  const fo = m.at("for", 104), th = m.at("three", 40), sd = m.at("sold", 84), pr = m.at("priciest", 6), re = m.at("receipt", 22), is = m.at("islands", 50), dk = m.at("denmark", 74), am = m.at("america", 96);
  const fall = ease((m.t - pr) / Math.max(10, re - pr));
  const bump = m.t >= re ? Math.sin((m.t - re) / 2) * Math.exp(-(m.t - re) / 8) : 0;
  const colors: Record<string, Fill> = {
    [VI]: m.t >= dk ? { ...FLAGS.denmark!, k: m.lerp([dk, dk + 12], [0, 1]) } : { fill: "#e8453c", k: m.lerp([is, is + 10], [0, 1]), trace: m.lerp([is, is + 22], [0, 1]), traceColor: "#ffffff" },
  };
  const a = m.t / 26;
  const zs = camOf(p, m).s / 45000;   // rings sized to the islands at the current zoom
  return (
    <MapStage p={p} look={LOOKS.tropic} colors={colors} whip={{ at: 8, lon: 0.35 }}
      screen={
        <g>
          {m.t >= pr ? (
            <g transform={`translate(${Math.sin(m.t / 5) * 40 * (1 - fall)} ${bump * 10}) rotate(${Math.sin(m.t / 6) * 14 * (1 - fall)} 750 380)`}>
              <Receipt x={775} y={340 - (1 - fall) * 700} to="DENMARK" price={fig.price ?? ""} printed={m.lerp([fo, fo + 18], [0, 1])} len={1.8} s={0.72} rot={3 + m.wave(44, 2)} flag={FLAGS.denmark!.flag!} />
              {m.t >= sd ? <Stamp x={790} y={545} text="SOLD" size={50} k={1} enter={sd} rot={-12} /> : null}
            </g>
          ) : null}
          {m.t >= am ? <Receipt x={315} y={340 - (1 - ease((m.t - am - 4) / 10)) * 600} to="ALASKA" price={fig.alaska ?? ""} s={0.72} rot={-4 + m.wave(38, 2, 1)} /> : null}
        </g>
      }>
      {([[-64.93, 18.34, 150], [-64.74, 18.33, 110], [-64.75, 17.73, 270]] as [number, number, number][]).map(([lo, la, rr], i) => (
        <On key={i} ll={[lo, la]} draw={(x, y) => <Ring x={x} y={y} r={rr * zs} k={m.lerp([th + i * 4, th + i * 4 + 12], [0, 1])} hit={dk + i * 3} seed={`vi${i}`} out={am} />} />
      ))}
      <MapLabel at={[-66.2, 18.55]} text="PUERTO RICO" size={54} k={m.pop(4)} out={is} />
      <MapLabel at={[-64.5, 17.93]} text="VIRGIN ISLANDS" size={48} k={m.pop(is + 4)} hit={dk} />
      <On ll={[-64.93, 18.36]} draw={(x, y) => (
        <g>
          <Pole x={x} y={y} name="Denmark" k={m.pop(dk - 2)} raise={m.lerp([dk, dk + 16], [0, 1]) - m.lerp([am, am + 14], [0, 1])} t={m.t} s={0.65} />
          <Pole x={x - 150} y={y + 6} name={FLAGS.usa!.flag!} k={m.pop(am - 2)} raise={m.lerp([am + 2, am + 18], [0, 1])} t={m.t} s={0.65} />
        </g>
      )} />
      <On ll={[-64.82 + 0.11 * Math.cos(a), 18.05 + 0.07 * Math.sin(a)]} draw={(x, y) => <Ferry x={x} y={y} flag="Denmark" t={m.t} s={0.8} a={Math.sin(a) * 6} />} />
    </MapStage>
  );
};
export default Islands;
