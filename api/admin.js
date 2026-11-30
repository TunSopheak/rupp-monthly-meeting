import { createHash, timingSafeEqual } from 'node:crypto';
import { MEETING } from '../meeting.js';
import { db } from './_lib/store.js';
import { KEY, json, route, tooMany } from './_lib/http.js';

const hash = text => createHash('sha256').update(text).digest();

// results for /admin.html. The password is only checked here, on the server.
export const GET = route(async request => {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return json({ error: 'no_password_set' }, 503);
  if (await tooMany(request, 'admin', 15)) return json({ error: 'too_many' }, 429);

  const given = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!timingSafeEqual(hash(given), hash(password))) return json({ error: 'wrong_password' }, 401);

  const [views, rsvp, opens, daily] = await Promise.all([
    db.hgetall(`${KEY}:views`),
    db.hgetall(`${KEY}:rsvp`),
    db.get(`${KEY}:opens`),
    db.get(`${KEY}:daily`)
  ]);
  return json({
    meeting: { id: MEETING.id, title: MEETING.letter.heading, start: MEETING.start },
    views,
    rsvp,
    opens: Number(opens) || 0,
    dailyOpens: Number(daily) || 0
  });
});
