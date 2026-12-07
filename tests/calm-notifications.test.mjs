import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { isWithinReminderWindow, reminderDestination, reminderPresentation } from '../src/lib/notification-rules.ts';
import { notificationArtIds,notificationImage } from '../src/lib/notifications-shared.ts';
const A='a'.repeat(64),B='b'.repeat(64);
async function database(){const db=new PGlite();await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create table sparky_account_progress(account_key text primary key,revision bigint default 0,state jsonb,updated_at timestamptz default now());create table sparky_media_progress(account_key text,track_id text,revision bigint,state jsonb,updated_at timestamptz,primary key(account_key,track_id));grant select,insert,update on sparky_account_progress to service_role;grant select,insert,update,delete on sparky_media_progress to service_role;`);for(const file of ['20260929000100_notification_center.sql','20261019000100_calm_notifications.sql'])await db.exec(readFileSync(new URL('../supabase/migrations/'+file,import.meta.url),'utf8'));await db.query('select sparky_notification_init($1),sparky_notification_init($2)',[A,B]);return db;}
const create=(db,account,kind='review',destination={view:'review'})=>db.query(`select * from sparky_notification_create($1,$2,(now() at time zone 'America/Sao_Paulo')::date,$3::jsonb,$4::jsonb,null)`,[account,kind,JSON.stringify(reminderPresentation(kind,account)),JSON.stringify(destination)]);
test('one logical reminder across concurrent kinds; retry reuses exact event; accounts independent',async()=>{const db=await database();try{const results=await Promise.all(['review','resume','daily-goal'].map(kind=>create(db,A,kind)));assert.equal(results.flatMap(r=>r.rows).length,1);const first=results.flatMap(r=>r.rows)[0];const retry=(await create(db,A,first.kind)).rows[0];assert.equal(retry.id,first.id);assert.deepEqual(retry.content,first.content);assert.equal((await create(db,B)).rows.length,1);}finally{await db.close();}});
test('cooldown, ignored-reminder backoff and resume lesson cooldown are enforced in SQL',async()=>{const db=await database();try{await create(db,A);await db.query(`update sparky_notifications set reminder_day=current_date-1,created_at=now()-interval '19 hours'`);assert.equal((await create(db,A,'resume')).rows.length,0);await db.query(`update sparky_notifications set created_at=now()-interval '21 hours'`);assert.equal((await create(db,A,'resume',{view:'lesson',lessonId:'a2-01'})).rows.length,1);await db.query(`update sparky_notifications set reminder_day=reminder_day-2,created_at=now()-interval '25 hours'`);assert.equal((await create(db,A,'resume',{view:'lesson',lessonId:'a2-01'})).rows.length,0);await db.query(`insert into sparky_notifications(account_key,kind,reminder_day,created_at,content,destination) values($1,'daily-goal',current_date-5,now()-interval '30 hours','{}','{}')`,[A]);assert.equal((await create(db,A,'daily-goal')).rows.length,0);await db.query(`update sparky_notifications set read_at=now()`);assert.equal((await create(db,A,'daily-goal')).rows.length,1);}finally{await db.close();}});
test('recent activity protects the full hour and artwork URLs are allowlisted',async()=>{const db=await database();try{await db.query(`update sparky_notification_preferences set last_activity_at=now()-interval '45 minutes' where account_key=$1`,[A]);assert.equal((await create(db,A)).rows.length,0);assert.equal(notificationImage('review','../bad'),'/notifications/review.webp');for(const id of notificationArtIds)assert.ok(readFileSync(new URL('../public'+notificationImage('review',id),import.meta.url)).length<100000);}finally{await db.close();}});
test('copy and art avoid recent choices and persist both languages',()=>{const recent=[];for(let i=0;i<6;i++){const content=reminderPresentation('review',A,new Date('2026-10-19T15:00:00Z'),recent);assert.ok(!recent.slice(0,3).some(item=>item.content.variant===content.variant));assert.ok(!recent.slice(0,3).some(item=>item.content.artwork===content.artwork));assert.ok(content.pt.body&&content.en.body);recent.unshift({kind:'review',content});}});

test('ELTiS calm notification destinations and tolerant 2h cron window work cleanly', () => {
  const at12 = new Date('2026-12-07T15:15:00.000Z'); // 12:15 BRT
  const at13 = new Date('2026-12-07T16:15:00.000Z'); // 13:15 BRT (tolerant +1h)
  const at14 = new Date('2026-12-07T17:15:00.000Z'); // 14:15 BRT (outside)
  assert.equal(isWithinReminderWindow('review', at12), true);
  assert.equal(isWithinReminderWindow('review', at13), true);
  assert.equal(isWithinReminderWindow('review', at14), false);

  const baseCtx = {
    preferences: { review: true, resume: true, daily_goal: true, goal_minutes: 15, goal_start_day: '2026-12-01', last_activity_at: null, active_until: null },
    progress: null,
    session: null,
    dailyActiveMs: null,
    eltis: { mistakesDue: 3, activeExamId: 'exam-1', dailyAnswered: 4, dailyGoalQuestions: 15, daysUntilExam: 10 },
  };
  assert.deepEqual(reminderDestination('review', baseCtx, at13), { view: 'eltis-mistakes' });
  assert.deepEqual(reminderDestination('resume', baseCtx, new Date('2026-12-07T19:10:00.000Z')), { view: 'eltis-exam-resume' });
  assert.deepEqual(reminderDestination('daily-goal', baseCtx, new Date('2026-12-07T22:10:00.000Z')), { view: 'eltis-daily-plan', daysUntilExam: 10 });
});
