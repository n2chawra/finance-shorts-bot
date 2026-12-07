/**
 * Google's Gemini API over plain fetch, for watching public YouTube videos (the study,
 * workers/study.ts; owner-approved 2026-11-13). Free tier only: no billing account is attached, so a
 * quota error ends the night's work instead of costing money.
 *
 * Models are tried in the order the caller lists them: a busy model (500/503/504, or a per-minute
 * 429) is retried with a growing, jittered wait, then hands the request to the next one. When every
 * model was busy, the whole list is tried again after a longer pause (`rounds`), because Gemini's
 * "high demand" spells usually pass within minutes (4 studies failed this way on 1 Dec 2026).
 */
import { z } from "zod";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
/** Free-tier models, tried in order; from the 13 Nov 2026 tests: 3.6 Flash answered every request. */
export const FREE_MODELS = ["gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.7-flash", "gemini-3.8-flash"];

export type Part =
  | { text: string }
  | { file_data: { file_uri: string; mime_type?: string }; video_metadata?: { fps?: number } }
  | { inline_data: { mime_type: string; data: string } };

const GenerateResponse = z.object({
  candidates: z.array(z.object({ content: z.object({ parts: z.array(z.object({ text: z.string().optional() }).passthrough()).optional() }).passthrough().optional(), finishReason: z.string().optional() }).passthrough()).optional(),
  usageMetadata: z.object({ promptTokenCount: z.number().optional(), totalTokenCount: z.number().optional() }).passthrough().optional(),
}).passthrough();

export type GeminiResult = { model: string; text: string; tokens: number | null };

/**
 * No model answered. `quota` = the free daily quota is spent on every model (try tomorrow);
 * `busy` = every failure was temporary (busy, rate-limited or slow), so the same request is worth
 * trying again later rather than marking it failed.
 */
export class GeminiUnavailable extends Error {
  constructor(message: string, readonly quota: boolean, readonly busy = false) { super(message); }
}

export type GeminiOptions = {
  key: string;
  models: string[];
  timeoutMs?: number;
  /** tries per model when it is busy (5xx or a per-minute 429) */
  busyTries?: number;
  /** first wait after a busy answer; doubles each try (with jitter) */
  busyWaitMs?: number;
  /** passes over the whole model list while every model is busy */
  rounds?: number;
  /** pause between passes */
  roundWaitMs?: number;
  /** JSON output: the response is valid JSON (and follows `schema` when given) */
  json?: boolean;
  schema?: unknown;
  /** give up after this many timeouts across models (a slow video is slow on every model) */
  maxTimeouts?: number;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
  random?: () => number;
};

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Seconds Google asks us to wait, from Retry-After or the error's RetryInfo `retryDelay` ("37s"). */
export function retryDelayMs(res: Response, detail: string): number | null {
  const h = Number(res.headers.get("retry-after"));
  if (Number.isFinite(h) && h > 0) return h * 1000;
  const m = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(detail);
  return m ? Number(m[1]) * 1000 : null;
}

/** A 429 for the free daily quota (not worth retrying today) rather than a per-minute limit. */
export function isDailyQuota(detail: string): boolean {
  return /PerDay|per day|daily/i.test(detail) && !/PerMinute|per minute/i.test(detail);
}

/** One generateContent call, falling through the model list. */
export async function generate(parts: Part[], opts: GeminiOptions): Promise<GeminiResult> {
  const f = opts.fetchImpl ?? fetch;
  const sleep = opts.sleep ?? defaultSleep;
  const random = opts.random ?? Math.random;
  const errors: string[] = [];
  const log = opts.log ?? (() => {});
  const busyTries = opts.busyTries ?? 4, baseWait = opts.busyWaitMs ?? 10_000;
  const rounds = opts.rounds ?? 3, roundWait = opts.roundWaitMs ?? 90_000;
  let quotaOnly = true, transientOnly = true, timeouts = 0;
  const dailyOut = new Set<string>();   // models with no free quota left today: skipped in later rounds
  const body = JSON.stringify({
    contents: [{ parts }],
    generationConfig: opts.json ? { responseMimeType: "application/json", ...(opts.schema ? { responseSchema: opts.schema } : {}) } : undefined,
  });

  for (let round = 0; round < rounds; round++) {
    let anyBusy = false;
    if (round > 0) {
      const wait = Math.round(roundWait * round * (0.8 + 0.4 * random()));
      log(`every model was busy: trying them all again in ${Math.round(wait / 1000)} s (round ${round + 1} of ${rounds})`);
      await sleep(wait);
    }
    for (const model of opts.models) {
      if (timeouts >= (opts.maxTimeouts ?? 2)) break;
      if (dailyOut.has(model)) continue;
      for (let attempt = 0; attempt < busyTries; attempt++) {
        let res: Response;
        const t0 = Date.now();
        try {
          res = await f(`${BASE}/models/${model}:generateContent`, {
            method: "POST",
            headers: { "content-type": "application/json", "x-goog-api-key": opts.key },
            body,
            signal: AbortSignal.timeout(opts.timeoutMs ?? 120_000),
          });
        } catch (e) {
          errors.push(`${model}: ${String(e).slice(0, 120)}`);
          log(`${model}: no answer after ${Math.round((Date.now() - t0) / 1000)} s (${String(e).slice(0, 80)})`);
          quotaOnly = false;
          timeouts++;
          break;   // a timeout: the next model
        }
        log(`${model}: HTTP ${res.status} in ${Math.round((Date.now() - t0) / 1000)} s`);
        if (res.ok) {
          const out = GenerateResponse.parse(await res.json());
          const text = (out.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
          if (!text.trim()) { errors.push(`${model}: empty answer (${out.candidates?.[0]?.finishReason ?? "no candidate"})`); quotaOnly = false; transientOnly = false; break; }
          return { model, text, tokens: out.usageMetadata?.totalTokenCount ?? null };
        }
        const raw = await res.text();
        const detail = raw.slice(0, 300).replace(/\s+/g, " ");
        errors.push(`${model}: ${res.status} ${detail}`);
        if (res.status === 429 && isDailyQuota(raw)) { dailyOut.add(model); break; }   // no free quota today: the next model
        if (res.status === 429 || res.status >= 500) {
          // busy or a per-minute limit: wait (as long as Google asks, else a doubling, jittered wait) and retry
          if (res.status !== 429) quotaOnly = false;
          anyBusy = true;
          if (attempt < busyTries - 1) {
            const wait = Math.min(retryDelayMs(res, raw) ?? baseWait * 2 ** attempt * (0.75 + 0.5 * random()), 120_000);
            await sleep(Math.round(wait));
          }
          continue;
        }
        quotaOnly = false; transientOnly = false;
        break;   // a request error (400, 403, 404 …): the next model
      }
    }
    if (!anyBusy || timeouts >= (opts.maxTimeouts ?? 2)) break;
  }
  const quota = quotaOnly && errors.length > 0 && dailyOut.size > 0 && opts.models.every((m) => dailyOut.has(m));
  throw new GeminiUnavailable(`no Gemini model answered:\n${errors.slice(-8).join("\n")}`, quota, !quota && transientOnly && errors.length > 0);
}

/** The JSON object inside an answer (models sometimes wrap it in a ```json fence). */
export function parseJson(text: string): unknown {
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(t);
}
