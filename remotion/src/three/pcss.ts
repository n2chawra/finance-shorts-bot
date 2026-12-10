// Contact-hardening soft shadows (PCSS) patched into three's shadow chunk, made deterministic and
// opt-in per light. drei's <SoftShadows> patches the chunk in a useEffect and recompiles the scene after
// the first draw, so a chunk's first frame could render with the old shadows; this patch is installed
// once, synchronously, at import, before any material compiles.
//
// A light opts in through its shadow radius: radius >= 100 means PCSS with a penumbra size of
// (radius − 100), e.g. shadow-radius={125} = size 25. Any smaller radius keeps three's own filter, so
// lights that don't ask (other canvases, old scenes) are unchanged. The noise that rotates the sample
// disk is a hash of the pixel position: the same frame always gives the same pixels.
import * as THREE from "three";

/** the shadow.radius that turns PCSS on at this penumbra size (0 = off: the plain soft filter) */
export const pcssRadius = (size: number, fallback = 1): number => (size > 0 ? 100 + size : fallback);

const SAMPLES = 8;
const FOCUS = 0.6;

const PCSS = /* glsl */ `
float pcssHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 pcssVogel(int i, int n, float angle) {
  float r = sqrt(float(i) + 0.5) / sqrt(float(n));
  float theta = float(i) * 2.399963 + angle;
  return vec2(cos(theta), sin(theta)) * r;
}
float pcssShadow(sampler2D shadowMap, vec2 shadowMapSize, vec4 coords, float size) {
  vec2 uv = coords.xy;
  float zReceiver = coords.z;
  float texel = 1.0 / shadowMapSize.x;
  float angle = pcssHash(gl_FragCoord.xy) * 6.2831853;
  // blocker search
  float blockerSum = float(${FOCUS});
  float blockers = 0.0;
  for (int i = 0; i < ${SAMPLES}; i++) {
    vec2 off = pcssVogel(i, ${SAMPLES}, angle) * texel * 2.0 * size;
    float d = unpackRGBAToDepth(texture2D(shadowMap, uv + off));
    if (d < zReceiver) { blockerSum += d; blockers += 1.0; }
  }
  if (blockers < 0.5) return 1.0;
  float avgBlocker = blockerSum / blockers;
  float penumbra = 1.25 * (zReceiver - avgBlocker) / avgBlocker;
  // filter
  float lit = 0.0;
  for (int i = 0; i < ${SAMPLES}; i++) {
    vec2 off = pcssVogel(i, ${SAMPLES}, angle) * texel * (1.0 + penumbra * size);
    lit += step(zReceiver, unpackRGBAToDepth(texture2D(shadowMap, uv + off)));
  }
  return lit / float(${SAMPLES});
}
`;

let installed = false;

/** Install the PCSS branch into three's shadow chunk (idempotent). */
export function installPCSS(): void {
  if (installed) return;
  installed = true;
  const chunk = THREE.ShaderChunk.shadowmap_pars_fragment;
  if (chunk.includes("pcssShadow")) return;
  const head = "#ifdef USE_SHADOWMAP";
  const test = "if ( frustumTest ) {";
  const a = chunk.indexOf(head);
  const b = chunk.indexOf(test);
  if (a < 0 || b < 0 || b < a) return; // a different three: leave its shadows alone
  const withFns = chunk.slice(0, a + head.length) + "\n" + PCSS + chunk.slice(a + head.length);
  const b2 = withFns.indexOf(test);
  THREE.ShaderChunk.shadowmap_pars_fragment =
    withFns.slice(0, b2) +
    "if ( frustumTest && shadowRadius >= 100.0 ) {\n\t\t\tshadow = pcssShadow( shadowMap, shadowMapSize, shadowCoord, shadowRadius - 100.0 );\n\t\t} else " +
    withFns.slice(b2);
}

installPCSS();
