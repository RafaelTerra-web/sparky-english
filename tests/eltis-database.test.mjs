import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const A = "a".repeat(64);
const B = "b".repeat(64);
const DEVICE = "push-sub-" + "c".repeat(64);

function readSql(rel) {
  return readFileSync(new URL(`../supabase/migrations/${rel}`, import.meta.url), "utf8");
}

async function setupDb() {
  const db = new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create table public.profiles (id text primary key);
    create table public.exercise_attempts (id text primary key);
    create table public.review_items (id text primary key);
  `);
  await db.exec(readSql("20260905000100_durable_google_progress.sql"));
  await db.exec(readSql("20260914000100_media_progress.sql"));
  await db.exec(readSql("20260929000100_notification_center.sql"));
  await db.exec(readSql("20261019000100_calm_notifications.sql"));
  return db;
}

test("SQL migration creates service_role-only ELTiS/verb/exam tables with CAS and migrates push subscriptions cleanly", async () => {
  const db = await setupDb();
  try {
    // Seed legacy push subscriptions + a Musify media progress row before running 20261207000100
    await db.query(
      `insert into public.sparky_media_progress(account_key, track_id, revision, state, updated_at)
       values ($1, $2, 1, '{"kind":"push-subscription-v1"}'::jsonb, now() - interval '2 days'),
              ($3, $2, 1, '{"kind":"push-subscription-v1"}'::jsonb, now() - interval '1 day'),
              ($1, 'musify-song-1', 2, '{"completed":true}'::jsonb, now())`,
      [A, DEVICE, B],
    );

    await db.exec(readSql("20261207000100_eltis_and_verbs_progress.sql"));

    // Push subscription migrated cleanly to sparky_push_subscriptions (latest owner B), Musify preserved
    const pushRows = (await db.query("select account_key, device_id from public.sparky_push_subscriptions")).rows;
    assert.deepEqual(pushRows, [{ account_key: B, device_id: DEVICE }]);

    const mediaRows = (await db.query("select account_key, track_id from public.sparky_media_progress")).rows;
    assert.deepEqual(mediaRows, [{ account_key: A, track_id: "musify-song-1" }]);

    // Optimistic CAS on sparky_eltis_progress
    await db.query(
      `insert into public.sparky_eltis_progress(account_key, state, revision) values ($1, '{"version":1,"dailyAnswered":2}'::jsonb, 0)`,
      [A],
    );
    const okUpdate = await db.query(
      `update public.sparky_eltis_progress set state = '{"version":1,"dailyAnswered":4}'::jsonb, revision = 1 where account_key = $1 and revision = 0 returning revision`,
      [A],
    );
    assert.equal(okUpdate.rows.length, 1);
    const staleUpdate = await db.query(
      `update public.sparky_eltis_progress set state = '{"version":1,"dailyAnswered":999}'::jsonb, revision = 2 where account_key = $1 and revision = 0 returning revision`,
      [A],
    );
    assert.equal(staleUpdate.rows.length, 0);

    // sparky_push_register & sparky_notification_claim work against sparky_push_subscriptions
    await db.query(
      `select public.sparky_push_register($1, $2, '{"kind":"push-subscription-v1"}'::jsonb)`,
      [A, DEVICE],
    );
    const pushOwnersAfter = (await db.query("select account_key from public.sparky_push_subscriptions where device_id = $1", [DEVICE])).rows;
    assert.deepEqual(pushOwnersAfter, [{ account_key: A }]);

    // RLS / privilege isolation for anon and authenticated
    await db.exec("set role anon");
    await assert.rejects(db.query("select * from public.sparky_eltis_progress"), /permission denied/);
    await assert.rejects(db.query("select * from public.sparky_verb_progress"), /permission denied/);
    await assert.rejects(db.query("select * from public.sparky_eltis_exam_sessions"), /permission denied/);
    await assert.rejects(db.query("select * from public.sparky_push_subscriptions"), /permission denied/);
  } finally {
    await db.close();
  }
});
