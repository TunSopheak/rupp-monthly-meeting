import { MEETING } from '../meeting.js';
import { buildICS } from '../js/calendar-links.js';

// served as /meeting.ics (see vercel.json). "inline" makes iPhone Safari
// show the Add to Calendar sheet instead of downloading a file.
export function GET() {
  return new Response(buildICS(), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="rupp-meeting-${MEETING.id}.ics"`,
      'Cache-Control': 'public, max-age=300'
    }
  });
}

export const HEAD = GET;
