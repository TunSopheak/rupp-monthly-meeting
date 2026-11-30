// Talks to the server (the files in /api).

// tell the organiser this person opened the notice
export function trackOpen(name) {
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, at: new Date().toISOString(), ua: navigator.userAgent }),
    keepalive: true
  }).catch(() => {});
}

// save "yes" or "no" (with a reason). Returns the saved answer, or throws.
export async function saveRsvp(name, status, reason = '') {
  const res = await fetch('/api/rsvp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, status, reason })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data.answer;
}
