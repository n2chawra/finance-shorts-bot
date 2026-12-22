import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { Prisma, type PrismaClient } from "@prisma/client";

import { importAgentNotifications } from "../lib/agents-sync.ts";
import { DISMISS_MS, notify, notifyAll, resolve, resolveOthers, workflowNotices } from "../lib/notify.ts";

/** Keeps the statements notify.ts sends. The rules live in them (one statement a call, nothing read back; 2026-12-22). */
function fake() {
  const sent: { sql: string; values: unknown[] }[] = [];
  const $executeRaw = async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const q = Prisma.sql(strings, ...values);
    sent.push({ sql: q.sql.replace(/\s+/g, " "), values: q.values });
    return 1;
  };
  return { prisma: { $executeRaw } as unknown as PrismaClient, sent };
}

const notice = { key: "agent:monthly:2026-11-long-length", source: "monthly", severity: "info" as const, title: "t", detail: "d", fix: "f",
  proposal: { setting: "longLengthMinSec", value: 480, current: 180 } };

test("a notice goes out whole, with its proposal, in one statement", async () => {
  const f = fake();
  await notify(f.prisma, notice);
  assert.equal(f.sent.length, 1);
  assert.deepEqual(JSON.parse(f.sent[0]!.values.find((v) => String(v).startsWith("[")) as string), [notice]);
  assert.match(f.sent[0]!.sql, /proposal = coalesce\(excluded\.proposal, n\.proposal\)/);   // one raised without a proposal keeps the old one
});

test("a decided proposal is never raised again; one the owner resolved stays closed for a week, any other comes back", async () => {
  const f = fake(), now = new Date("2026-12-22T06:00:00Z");
  await notifyAll(f.prisma, [notice], now);
  const { sql, values } = f.sent[0]!;
  assert.match(sql, /WHERE n\."decidedAt" IS NULL$/);
  assert.match(sql, /"resolvedAt" = CASE WHEN n\."dismissedAt" > \S+::timestamp THEN n\."resolvedAt" END/);
  assert.ok(values.includes(new Date(now.getTime() - DISMISS_MS).toISOString()));
});

test("many notices take one statement, the last of a repeated key counts, and only a notice that names a channel sets it", async () => {
  const f = fake();
  await notifyAll(f.prisma, [notice, { ...notice, title: "newer" }, { ...notice, key: "buffer:x", channelId: "x" }, { ...notice, key: "quota", channelId: null }]);
  const lists = f.sent.map((s) => (JSON.parse(s.values.find((v) => String(v).startsWith("[")) as string) as { key: string; title: string }[]).map((n) => `${n.key} ${n.title}`));
  assert.deepEqual(lists, [["buffer:x t", "quota t"], [`${notice.key} newer`]]);
  assert.deepEqual(f.sent.map((s) => /"channelId" = excluded/.test(s.sql)), [true, false]);
  await notifyAll(f.prisma, []);
  assert.equal(f.sent.length, 2);   // nothing to raise: nothing sent
});

test("resolving closes what is open and forgets a dismissal; resolveOthers leaves the keys to keep", async () => {
  const f = fake();
  await resolve(f.prisma, "k");
  await resolveOthers(f.prisma, ["a:agent:x:", "a:agent:y:"], new Set(["a:agent:x:1"]));
  assert.ok(f.sent.every((s) => /"dismissedAt" = NULL/.test(s.sql) && /"resolvedAt" IS NULL OR n\."dismissedAt" IS NOT NULL/.test(s.sql)));
  assert.ok(f.sent[0]!.values.includes("k"));
  assert.deepEqual(f.sent[1]!.values.filter(Array.isArray), [["a:agent:x:", "a:agent:y:"], ["a:agent:x:1"]]);
});

test("workflow notices: each workflow's latest run decides, a daily job's failure stays raised", () => {
  const run = (name: string, conclusion: string, at: string) => ({ name, conclusion, html_url: `https://x/${name}/${at}`, created_at: at });
  const checks = workflowNotices([run("Data audit", "failure", "2026-11-12T16:20:00Z"), run("Publish", "success", "2026-11-13T03:31:00Z"),
    run("Publish", "failure", "2026-11-13T03:11:00Z")]);
  assert.deepEqual(checks.map((c) => [c.key, c.raise?.severity ?? null]), [["workflow:Data audit", "warning"], ["workflow:Publish", null]]);
  assert.match(checks[0]!.raise!.detail, /2026-11-12T16:20:00Z/);
});

/** The notices are written with SQL, which a channel's client (lib/scoped.ts) adds nothing to: on 2026-12-22 one Ingest run
 * stored every channel's agent notices under the default channel. */
test("an agent's notices go in under their own channel, and only that channel's dropped ones close", async () => {
  const f = fake(), root = mkdtempSync(path.join(tmpdir(), "notices-")), before = process.env.CHANNEL;
  try {
    process.env.CHANNEL = "india-maps";
    mkdirSync(path.join(root, "channels", "india-maps", "notifications"), { recursive: true });
    writeFileSync(path.join(root, "channels", "india-maps", "notifications", "auditor.json"),
      JSON.stringify({ notifications: [{ key: "ctr", severity: "warning", title: "t", detail: "d", fix: "f" }] }));
    await importAgentNotifications(f.prisma, root, "india-maps");
    const raised = f.sent.flatMap((s) => s.values).filter((v) => String(v).startsWith("[")).flatMap((v) => JSON.parse(v as string) as { key: string; channelId?: string }[]);
    assert.deepEqual(raised.map((n) => [n.key, n.channelId]), [["india-maps:agent:auditor:ctr", "india-maps"]]);
    const closing = f.sent.flatMap((s) => s.values.flat()).filter((v): v is string => typeof v === "string" && /agent:\w+:$/.test(v));
    assert.ok(closing.length > 1 && closing.every((p) => p.startsWith("india-maps:agent:")), closing.join(", "));
  } finally {
    if (before === undefined) delete process.env.CHANNEL; else process.env.CHANNEL = before;
    rmSync(root, { recursive: true, force: true });
  }
});
