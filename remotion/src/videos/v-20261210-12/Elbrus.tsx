// Build: "Count the Caucasus as Europe, and Europe's peak is Elbrus, {fact5}." The Caucasus between the Black Sea and the
// Caspian: a dashed continent line draws along the ridge, the range rises, a EUROPE tag drops north of it, Russia traces
// in its flag as the camera moves in, and twin-summited Elbrus rises with its height sign (params.fig).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { On } from "./props";
import { Summit } from "./summit";

const RIDGE: [number, number][] = [[37.5, 44.8], [40.0, 43.7], [42.4, 43.2], [44.5, 42.7], [46.5, 41.9], [49.5, 40.6]];

const Elbrus: React.FC<SceneProps> = (p) => (
  <Summit p={p} c={{
    from: { center: [44, 43.4], scale: 2300 }, to: { center: [42.6, 43.4], scale: 3600 }, zoomAt: "caucasus",
    flags: [{ name: "Russia", flag: "Russia", fill: "#d52b1e", at: "europes" }], peak: [42.44, 43.35], label: "ELBRUS", labelAt: [42.44, 42.2],
    riseAt: "counting", h: 300, twin: true, growAt: "elbrus", climbAt: "climb",
    extras: (m, x, y) => {
      const e = m.at("snow", 100);
      const k = m.lerp([e, e + 16], [0, 1]);
      return k > 0 ? <g opacity={Math.min(1, k)}>{[0, 1, 2].map((j) => <path key={j} d={`M${x + 20},${y - 290 + j * 14} q${50 * k + 20 * j},${-8 - j * 4} ${(110 + 30 * j) * k + (m.t % 20) * 3},${4}`} fill="none" stroke="#ffffff" strokeWidth={8 - j * 2} strokeLinecap="round" opacity={0.85 - j * 0.2} />)}</g> : null;
    },
    under: (m) => {
      const c = m.at("counting", 10), ca = m.at("counting", 10) + 6, eu = m.at("caucasus", 26);
      return (
        <g>
          {RIDGE.slice(0, -1).map((a, i) => (
            <On key={i} at={a} draw={(x0, y0) => <On at={RIDGE[i + 1]!} draw={(x1, y1) => {
              const k = m.lerp([c + i * 3, c + i * 3 + 8], [0, 1]);
              return k > 0 ? <g>
                <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * k} y2={y0 + (y1 - y0) * k} stroke="#ffffff" strokeWidth={10} strokeDasharray="26 18" strokeLinecap="round" />
                {m.t > ca ? [0.25, 0.75].map((q) => <path key={q} d={`M${x0 + (x1 - x0) * q - 40},${y0 + (y1 - y0) * q + 30} l40,${-60 * Math.min(1, (m.t - ca) / 10)} l40,${60 * Math.min(1, (m.t - ca) / 10)} Z`} fill="#8d7a68" stroke={INK} strokeWidth={4} />) : null}
              </g> : null;
            }} />} />
          ))}
          <On at={[40.5, 46.2]} draw={(x, y) => <Stamp x={Math.min(Math.max(x, 250), 760)} y={Math.max(y, 420)} text="EUROPE" size={60} rot={-4} k={m.pop(eu)} hit={eu + 10} />} />
        </g>
      );
    },
  }} />
);
export default Elbrus;
