import { Redis } from '@upstash/redis';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Vercel injects KV_* (older Upstash integration) or UPSTASH_REDIS_* names
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const isLocal = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'development';

export const db = url && token ? redisStore() : isLocal ? fileStore() : missingStore();

function redisStore() {
  const r = new Redis({ url, token });
  return {
    get: k => r.get(k),
    incr: k => r.incr(k),
    expire: (k, s) => r.expire(k, s),
    sadd: (k, v) => r.sadd(k, v),
    hget: (k, f) => r.hget(k, f),
    hset: (k, f, v) => r.hset(k, { [f]: v }),
    hgetall: async k => (await r.hgetall(k)) || {}
  };
}

// local dev without Redis: keep data in .dev-data.json
function fileStore() {
  const file = join(process.cwd(), '.dev-data.json');
  const load = () => {
    try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return {}; }
  };
  const save = data => writeFileSync(file, JSON.stringify(data, null, 2));
  const read = (data, k) => {
    if (data[k]?.exp < Date.now()) delete data[k];
    return data[k];
  };
  const change = (k, empty, fn) => {
    const data = load();
    data[k] = read(data, k) || { v: empty };
    const result = fn(data[k]);
    save(data);
    return result;
  };

  return {
    get: async k => read(load(), k)?.v ?? null,
    incr: async k => change(k, 0, e => ++e.v),
    expire: async (k, s) => change(k, null, e => { e.exp = Date.now() + s * 1000; }),
    sadd: async (k, m) => change(k, [], e => e.v.includes(m) ? 0 : e.v.push(m) && 1),
    hget: async (k, f) => read(load(), k)?.v[f] ?? null,
    hset: async (k, f, val) => change(k, {}, e => { e.v[f] = val; }),
    hgetall: async k => read(load(), k)?.v || {}
  };
}

function missingStore() {
  const fail = async () => {
    const err = new Error('Redis is not connected. Add Upstash in Vercel → Storage.');
    err.status = 503;
    throw err;
  };
  return { get: fail, incr: fail, expire: fail, sadd: fail, hget: fail, hset: fail, hgetall: fail };
}
