import { db } from './_lib/store.js';
import { KEY, KEEP_SECONDS, json, route, readJson, cleanName, nameKey, tooMany, phnomPenhDay } from './_lib/http.js';

// someone opened the envelope
export const POST = route(async request => {
  if (await tooMany(request, 'track', 20)) return json({ error: 'too_many' }, 429);

  const body = await readJson(request);
  const name = cleanName(body?.name);
  if (!name) return json({ error: 'bad_name' }, 400);

  const id = nameKey(name);
  const now = new Date();
  const ua = String(body.ua || request.headers.get('user-agent') || '').slice(0, 300);
  const dayKey = `${KEY}:day:${phnomPenhDay(now)}`;

  // each person counts once per day; every open still adds to the total
  const newToday = (await db.sadd(dayKey, id)) === 1;
  const old = await db.hget(`${KEY}:views`, id);
  await db.hset(`${KEY}:views`, id, {
    name,
    first: old?.first || now.toISOString(),
    last: now.toISOString(),
    opens: (old?.opens || 0) + 1,
    days: (old?.days || 0) + (newToday ? 1 : 0),
    ua
  });
  await db.incr(`${KEY}:opens`);
  if (newToday) await db.incr(`${KEY}:daily`);

  for (const k of [dayKey, `${KEY}:views`, `${KEY}:opens`, `${KEY}:daily`]) {
    await db.expire(k, KEEP_SECONDS);
  }
  return json({ ok: true });
});
