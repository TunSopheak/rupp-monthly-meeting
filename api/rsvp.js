import { db } from './_lib/store.js';
import { KEY, KEEP_SECONDS, json, route, readJson, cleanName, cleanText, nameKey, tooMany } from './_lib/http.js';

// yes / no answer. The latest answer replaces the old one.
export const POST = route(async request => {
  if (await tooMany(request, 'rsvp', 10)) return json({ error: 'too_many' }, 429);

  const body = await readJson(request);
  const name = cleanName(body?.name);
  const status = body?.status;
  if (!name) return json({ error: 'bad_name' }, 400);
  if (status !== 'yes' && status !== 'no') return json({ error: 'bad_status' }, 400);

  // asking permission in advance: a reason is required for "no"
  const reason = status === 'no' ? cleanText(body.reason, 300) : '';
  if (status === 'no' && !reason) return json({ error: 'bad_reason' }, 400);

  const answer = { name, status, reason, at: new Date().toISOString() };
  await db.hset(`${KEY}:rsvp`, nameKey(name), answer);
  await db.expire(`${KEY}:rsvp`, KEEP_SECONDS);
  return json({ ok: true, answer });
});
