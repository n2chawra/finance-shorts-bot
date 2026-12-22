import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { test } from "node:test";

import { byteMeter } from "../../apps/dashboard/src/lib/egress.ts";
import { jobName } from "../lib/db.ts";
import { type EgressDays, BRAKE_MB, LIMIT_MB, WARN_MB, egressBrake, egressNotice } from "../lib/egress.ts";

const MB = 1024 * 1024, NOW = new Date("2026-12-22T18:00:00Z");

/** Not on the counted client yet, about 13 MB a day together (2026-12-22). Never add one. */
const NOT_YET = ["data-audit.ts", "stats-deep.ts"];

test("every worker counts its egress: the client comes from lib/db.ts, never straight from Prisma", () => {
  const dir = path.resolve(import.meta.dirname, "..");
  const own = [...readdirSync(dir).filter((f) => f.endsWith(".ts")), ...readdirSync(path.join(dir, "lib")).filter((f) => f.endsWith(".ts")).map((f) => `lib/${f}`)]
    .filter((f) => f !== "lib/db.ts" && !NOT_YET.includes(f) && /new PrismaClient\(/.test(readFileSync(path.join(dir, f), "utf8")));
  assert.deepEqual(own, []);
});

test("the meter counts what the sockets receive, open and closed", async () => {
  const server = net.createServer((s) => s.end(Buffer.alloc(5000))).listen(0, "127.0.0.1");
  await new Promise((ok) => server.once("listening", ok));
  const meter = byteMeter(), { port } = server.address() as net.AddressInfo;
  for (let i = 0; i < 2; i++) {
    const s = meter.config.stream();
    s.connect(port, "127.0.0.1").resume();
    await new Promise((ok) => s.once("close", ok));
  }
  assert.equal(meter.bytes(), 10_000);
  server.close();
});

test("a normal day raises nothing; a day over the warning names the jobs behind it", () => {
  const day = (mb: number): EgressDays[string] => ({ ingest: [mb * 0.7 * MB, 20], publish: [mb * 0.3 * MB, 1] });
  assert.equal(egressNotice({}, NOW), null);
  assert.equal(egressNotice({ "2026-12-22": day(WARN_MB - 1), "2026-12-21": day(18) }, NOW), null);
  const warn = egressNotice({ "2026-12-22": day(46) }, NOW)!;
  assert.equal(warn.severity, "warning");
  assert.match(warn.title, /46 MB today/);
  assert.match(warn.detail, /ingest 32\.2 MB in 20 runs, publish 13\.8 MB in 1 run\b/);
  assert.equal(egressNotice({ "2026-12-22": day(BRAKE_MB) }, NOW)!.severity, "critical");
  assert.match(egressNotice({ "2026-12-22": day(5), "2026-12-21": day(90) }, NOW)!.title, /90 MB yesterday/);
  assert.equal(egressNotice({ "2026-12-20": day(200) }, NOW), null);   // older days are over
  assert.ok(WARN_MB < BRAKE_MB && BRAKE_MB < LIMIT_MB);
});

test("past the brake heavy work waits for the next day", async () => {
  const db = (mb: number) => ({ $queryRaw: async () => [{ b: mb * MB }] }) as never;
  assert.equal(await egressBrake(db(BRAKE_MB - 1), "Stats deep", NOW), false);
  assert.equal(await egressBrake(db(BRAKE_MB), "Stats deep", NOW), true);
});

test("a job is counted under its script's name", () => {
  assert.equal(jobName(["node", "/repo/workers/stats-deep.ts"]), "stats-deep");
  assert.equal(jobName(["node"]), "script");
});
