/**
 * Art shared by Naksha Bharat's items of 2026-12-21.
 *
 * KUTCH: the district's outline. The kit has no district shapes, so it is Gujarat's own shape from India's official
 * map (flat/data/india.json) cut along the district's eastern boundary with Banaskantha, Patan, Surendranagar and
 * Morbi (hand-traced through the Great and Little Rann to the head of the Gulf of Kutch at Surajbari): the Pakistan
 * border on the north-west, the Gulf of Kutch on the south and Sir Creek on the west are the map's own lines. Its
 * area on the data comes to 44,770 km² (Kerala's on the same data: 37,731), within 3% of the official figures.
 *
 * TrueShape: a shape laid equal-area about its own middle, at a scale fixed so its drawn area is exactly the
 * official area (km²) given, so two shapes compare truly.
 */
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";
import type { Feature, Geometry } from "geojson";

export const KUTCH: Feature<Geometry> = {"type":"Feature","properties":{},"geometry":{"type":"Polygon","coordinates":[[[71.083,24.412],[71.075,24.436],[70.977,24.465],[70.981,24.535],[70.955,24.585],[70.977,24.64],[71.064,24.683],[71.057,24.693],[71.222,24.637],[71.3,24.656],[71.3,24.64],[71.12,24.35],[71.18,24.0],[71.42,23.82],[71.7,23.56],[71.74,23.32],[71.48,23.1],[71.0,23.02],[70.7,23.02],[70.54,23.03],[70.517,23.016],[70.528,23.047],[70.503,23.104],[70.467,23.13],[70.399,23.069],[70.411,23.023],[70.392,22.941],[70.303,22.938],[70.233,23.0],[70.222,22.959],[70.163,22.949],[70.129,22.969],[70.131,22.994],[70.11,22.959],[70.135,22.93],[69.833,22.858],[69.78,22.827],[69.716,22.747],[69.586,22.761],[69.338,22.833],[69.202,22.852],[69.04,22.951],[68.866,23.02],[68.654,23.158],[68.6,23.225],[68.623,23.268],[68.552,23.26],[68.541,23.278],[68.561,23.316],[68.607,23.326],[68.561,23.364],[68.521,23.369],[68.515,23.399],[68.536,23.421],[68.475,23.405],[68.459,23.42],[68.466,23.446],[68.424,23.446],[68.486,23.514],[68.437,23.549],[68.447,23.503],[68.412,23.495],[68.409,23.621],[68.491,23.619],[68.469,23.659],[68.534,23.679],[68.584,23.735],[68.638,23.762],[68.671,23.816],[68.726,23.819],[68.822,23.878],[68.767,23.878],[68.718,23.841],[68.633,23.833],[68.599,23.782],[68.428,23.714],[68.327,23.587],[68.181,23.594],[68.143,23.613],[68.2,23.66],[68.233,23.645],[68.276,23.666],[68.28,23.686],[68.241,23.674],[68.209,23.696],[68.198,23.775],[68.164,23.758],[68.184,23.843],[68.207,23.877],[68.26,23.896],[68.264,23.936],[68.3,23.911],[68.343,23.969],[68.354,23.939],[68.432,23.967],[68.724,23.965],[68.726,24.289],[68.747,24.331],[68.799,24.329],[68.82,24.25],[68.839,24.236],[68.904,24.321],[68.963,24.257],[69.068,24.288],[69.167,24.253],[69.281,24.284],[69.563,24.277],[69.715,24.169],[69.972,24.165],[70.052,24.202],[70.11,24.305],[70.243,24.331],[70.299,24.363],[70.521,24.425],[70.563,24.424],[70.575,24.4],[70.546,24.362],[70.56,24.287],[70.622,24.241],[70.776,24.237],[70.851,24.265],[70.841,24.306],[70.918,24.362],[71.007,24.364],[71.083,24.412]]]}} as never;

const R_KM = 6371;

/** The path of `f` laid equal-area about its middle at `pxPerKm`, its area stretched to `km2` exactly. */
export function trueShape(f: Feature<Geometry>, km2: number, pxPerKm: number) {
  const dataKm2 = geoArea(f) * R_KM * R_KM;
  const s = pxPerKm * Math.sqrt(km2 / dataKm2);
  const c = geoCentroid(f) as [number, number];
  const path = geoPath(geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).scale(R_KM * s).translate([0, 0]));
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  return { path, d: (g: Feature<Geometry> = f) => path(g) ?? "", x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}
