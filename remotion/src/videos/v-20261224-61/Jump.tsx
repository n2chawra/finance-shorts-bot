// Jump: "बॉर्डर पार, और राजस्थान {fact5}। दुगने से ज़्यादा!" A small car drives from Gujarat's pump across the bright state line
// on "बॉर्डर", Rajasthan paints deep red and its board rolls up its rate (Madhya Pradesh painting beside it) on "राजस्थान",
// and Gujarat's gauge bar is laid twice beside Rajasthan's, which still rises above both, on "दुगने".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Txt, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { At, C, CITY, Car, GaugeBar, MapBeat, Station, before, paintOn, paramsOf, pctOf } from "./props";

/** The car's road: from beside Gujarat's pump (screen offset) to a stop by Rajasthan's, eased, with a little bounce on the way. */
const Drive: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const proj = useAt();
  const A = proj(CITY.Ahmedabad!), B = proj(CITY.Jaipur!);
  if (!A || !B) return null;
  const a: [number, number] = [A[0] + 270, A[1] + 250], b: [number, number] = [B[0] + 760, B[1] + 360];
  const bob = k > 0 && k < 1 ? 5 * Math.abs(Math.sin(t / 2)) : 0;
  return <Car x={a[0] + (b[0] - a[0]) * k} y={a[1] + (b[1] - a[1]) * k - bob} s={1.3} roll={420 * k + t * 0.5} />;
};

const Jump: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const bo = m.at("border", 2), ra = m.at("rajasthan", 18), du = m.at("dugne", 40);
  const drive = m.lerp([bo, ra + 24], [0, 1], (x) => x * x * (3 - 2 * x));
  const g = pctOf(fig.gujarat), r = pctOf(fig.rajasthan);
  const twice = m.lerp([du, du + 22], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.gujarat], ["border", C.border], ["rajasthan", { c: [75.0, 25.2], ppd: 72 }], ["dugne", { c: [76.0, 25.3], ppd: 80 }, 30]]}
      states={() => ({ ...before(3), Rajasthan: paintOn(m, "Rajasthan", ra, CITY.Jaipur), "Madhya Pradesh": paintOn(m, "Madhya Pradesh", ra + 10, CITY.Bhopal) })}>
      {() => (
        <g>
          <At at={CITY.Ahmedabad!}>{(x, y) => <Station x={x + 40} y={y + 220} t={m.t} at={-30} name={labels.gujarat ?? "गुजरात"} fig={fig.gujarat} s={0.8} dx={40} gauge={false} k={1 - m.lerp([ra - 6, ra + 6], [0, 1])} hit={bo} />}</At>
          <At at={CITY.Jaipur!}>{(x, y) => (
            <g>
              <Station x={x} y={y + 260} t={m.t} at={ra} name={labels.rajasthan ?? ""} fig={fig.rajasthan} pct={r} s={0.8} k={m.pop(ra - 8, 8)} gauge={false} coins />
              {m.t >= ra + 18 ? (
                <g>
                  <GaugeBar x={x + 200} y={y + 300} h={560} w={100} frac={(r / 40) * m.lerp([ra + 20, du - 6], [0, 1])} k={m.pop(ra + 18, 10)} t={m.t} color="#e2553f" hit={du + 10} />
                  {m.t >= du - 2 ? <GaugeBar x={x + 320} y={y + 300} h={560 * (g / 40) + 16} w={100} frac={Math.min(1, twice * 2)} t={m.t} color="#f2c14e" /> : null}
                  {twice > 0.5 ? <g transform={`translate(0 ${-200 * Math.pow(1 - Math.min(1, (twice - 0.5) * 2), 2)})`}><GaugeBar x={x + 320} y={y + 300 - 560 * (g / 40) - 4} h={560 * (g / 40) + 16} w={100} frac={1} t={m.t} color="#f2c14e" hit={du + 16} /></g> : null}
                </g>
              ) : null}
            </g>
          )}</At>
          {drive < 1 ? <Drive k={drive} t={m.t} /> : null}
          <At at={CITY.Bhopal!}>{(x, y) => m.t >= ra + 10 ? <g opacity={m.pop(ra + 10, 8)}><Txt x={x + 40} y={y + 60} size={46} fill={INK} weight={800}>{labels.mp ?? ""}</Txt></g> : null}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Jump;
