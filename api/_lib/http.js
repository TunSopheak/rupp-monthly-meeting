import { MEETING } from '../../meeting.js';
import { db } from './store.js';

// all data for this meeting lives under meeting:<id>
export const KEY = 'meeting:' + MEETING.id;
// keep data ~4 months, then Redis removes it by itself
export const KEEP_SECONDS = 60 * 60 * 24 * 120;

export function json(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

// catch errors so the page gets JSON instead of a crash
export function route(fn) {
  return async request => {
    try {
      return await fn(request);
    } catch (err) {
      console.error(err);
      return json({ error: err.status === 503 ? 'storage_not_connected' : 'server_error' }, err.status || 500);
    }
  };
}

export async function readJson(request) {
  const text = await request.text();
  if (text.length > 2000) return null;
  try {
    const body = JSON.parse(text);
    return body && typeof body === 'object' ? body : null;
  } catch {
    return null;
  }
}

// trims and squashes spaces; returns null if too long or not text
export function cleanText(value, max) {
  if (typeof value !== 'string') return null;
  const text = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length <= max ? text : null;
}

// a typed name: 2–60 characters. Khmer keyboards often put an invisible
// zero-width space between words, so treat it like a normal space.
export function cleanName(value) {
  const name = cleanText(typeof value === 'string' ? value.replace(/​/g, ' ').replace(/﻿/g, '') : value, 60);
  return name && name.length >= 2 ? name : null;
}

// same person even if typed with different spaces or capital letters
export function nameKey(name) {
  return name.normalize('NFC').toLowerCase();
}

// simple per-IP limit: `limit` requests per minute for each route
export async function tooMany(request, name, limit) {
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim()
    || request.headers.get('x-real-ip') || 'unknown';
  const key = `ratelimit:${name}:${ip}:${Math.floor(Date.now() / 60000)}`;
  const count = await db.incr(key);
  if (count === 1) await db.expire(key, 120);
  return count > limit;
}

// "2026-12-06" in Phnom Penh time
export function phnomPenhDay(date = new Date()) {
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' });
}
