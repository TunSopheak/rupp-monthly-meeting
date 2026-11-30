# RUPP Monthly Meeting

Meeting notice page for the CDCO RUPP Scholar Team (Child's Dream Cambodia).
Live at https://rupp-monthly-meeting.vercel.app. Vercel deploys automatically on every push to `main`.

What the page does:

- Asks for the visitor's name once (they type it), then the envelope comes down and waits for a tap
- Records who opened it (`/api/track`) and who will come (`/api/rsvp`)
- Plays a Khmer-style tune with a soft choir after the envelope is tapped (mute button in the corner)
- Countdown, "add to calendar" and share buttons
- `/admin.html` shows the results (password protected)

## Every month: change the meeting

You only edit **one file**: `meeting.js`.

1. Open `meeting.js` and change the values:
   - `id`: the meeting date, e.g. `'2027-01-10'`. Results are saved under this id, so a new id starts with empty results.
   - `start`, `end`: Phnom Penh time, keep the `+07:00`. The countdown and calendar use these.
   - `letter`: the text on the letter (heading, date, time, place, facilitators, agenda, signing date...).
     Add or remove agenda items by adding or removing lines in the `agenda` list.
   - `calendar`: the title, place and description of the calendar event.
   - `preview`: the text for the Telegram link preview and the preview picture.
2. Update the link preview (page title, preview text and `assets/og-image.png`):
   ```bash
   npm run update-preview
   ```
   It uses the Chrome already on your computer (set `CHROME_PATH` if it can't find it).
   Open `assets/og-image.png` and check that the Khmer text looks right.
3. Push:
   ```bash
   git add .
   git commit -m "Meeting notice for 10 Jan 2027"
   git push
   ```
4. Refresh the Telegram preview (see below) before you send the link.

To check the page on your computer first, run `vercel dev` (see "Local development" below) and open http://localhost:3000.

## Files

| File | What it is |
| --- | --- |
| `meeting.js` | **Everything that changes each month** |
| `index.html` | The notice page (markup only) |
| `admin.html` | Results page for the organiser |
| `css/main.css` | Styles for the notice page, in sections: sky, envelope, name step, letter, RSVP, music, calendar popup |
| `css/admin.css` | Styles for the results page |
| `js/main.js` | Starts the notice page and says what happens when the envelope opens |
| `js/letter.js` | Puts the text from `meeting.js` into the page, and the countdown |
| `js/name.js` | The "type your name" step |
| `js/envelope.js` | The envelope: tilt, press and the opening animation |
| `js/rsvp.js` | The "will you come?" card |
| `js/calendar.js` | "Add to calendar" and "Share" buttons |
| `js/calendar-links.js` | Builds the Google / Outlook links and the `.ics` file (also used by `api/ics.js`) |
| `js/music.js` | The tune and the music player (volume, 3-minute stop, mute button) |
| `js/instruments.js` | The sounds: roneat, khim, chhing, skor and the choir |
| `js/effects.js` | Falling feathers, confetti, sparkles, cards appearing on scroll |
| `js/ui.js` | Small shared helpers (icons, the toast message) |
| `js/api.js` | Sends opens and answers to the server |
| `js/admin.js` | The results page |
| `api/` | Vercel Functions: `track`, `rsvp`, `admin`, `ics` |
| `scripts/` | `update-preview.mjs` and the preview picture template (not deployed) |
| `assets/og-image.png` | The picture Telegram shows in the link preview |

Icons are drawn once in an SVG "sprite" at the top of `index.html` (and `admin.html`) and used with `<use href="#i-calendar"/>`.

### Reset data for a new month

Changing `MEETING.id` is the reset: the new month starts at zero and the old month's data stays under its old key.
Old data deletes itself after about 4 months. To delete it sooner, open the database in Upstash
(Vercel → Storage → your database → Open in Upstash → Data Browser) and delete the keys that start with `meeting:<old id>`.

To clear a test answer during the same month, delete the field (the person's name in lowercase, single spaces) in the hash `meeting:<id>:rsvp` or `meeting:<id>:views`.

## See the results

Open https://rupp-monthly-meeting.vercel.app/admin.html and enter the admin password.

- Cards: how many opened the page, will attend, can't attend
- One table, newest first: name, first opened time, answer, reason. Filter it by answer (all / attending / not attending / no answer yet).
- **Export CSV** downloads everything (opens fine in Excel and Google Sheets, Khmer included)

There is no member list. People type their own name, so **the admin page only shows people who opened the page**.
To find who hasn't opened it yet, compare the table with your Telegram group.

Names are saved as typed, but matched by a normalized key (trimmed, single spaces, lowercase for Latin letters).
So "Tun Sopheak" and "tun  sopheak" count as one person, and their opens and RSVP merge.
Different spellings (e.g. "Sopheak Tun", or a Khmer name vs. an English one) still show as separate rows.

The password is only checked on the server (`/api/admin`). It is never in the page code.

## One-time setup in Vercel

### 1. Connect Upstash Redis

1. Vercel dashboard → project **rupp-monthly-meeting** → **Storage** tab
2. **Create Database** → **Marketplace** → **Upstash** → **Upstash for Redis** → Continue
3. Pick the free plan and the region closest to Cambodia (e.g. Singapore), then create it
4. **Connect** it to the `rupp-monthly-meeting` project, for Production, Preview and Development
5. Redeploy (Deployments → ⋯ → Redeploy), so the functions get the new env vars

Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).
The code accepts either name.

### 2. Set the admin password

Project → **Settings** → **Environment Variables** → add `ADMIN_PASSWORD` with a long password, for Production (and Preview if you want). Redeploy.

### 3. Local development

```bash
npm install
vercel login
vercel link          # choose the rupp-monthly-meeting project
vercel env pull      # writes .env.local with the Redis vars and ADMIN_PASSWORD
vercel dev           # http://localhost:3000
```

If the Redis vars are missing locally, the API saves to `.dev-data.json` instead, so you can still click around offline.
On the live site, a missing database gives a clear error instead.

## Add to calendar

One button that does the right thing on each device:

- **Android**: opens the Google Calendar "add event" link. The app opens with the event filled in. Tap Save.
- **iPhone / iPad**: opens `/meeting.ics` (a real URL served as `text/calendar`, not a download). Safari shows its own "Add to Calendar" sheet.
- **Desktop**: a small popup with Google Calendar, Outlook and Apple/Other.
- **Inside Telegram's browser**: a hint to use "Open in browser", plus the Google Calendar link (which usually works there).

The event has a reminder 1 hour before (`reminderMinutes` in `meeting.js`).

## Music

The default tune is a short Khmer-style melody written for this page, in the five-note scale (C D E G A).
The browser plays it with the Web Audio API: the melody sounds like a roneat (wooden xylophone, played in octaves with rolls on long notes),
with a khim (hammered dulcimer) underneath, chhing (small cymbals) and skor (drum) keeping time, and a soft wordless "aah" choir, like angels singing.
When the seal breaks, a khim sweep plays and the choir swells. The choir is synthesized, so it has no words: each note is sung by three slightly out-of-tune "singers" who slide into the note and grow a vibrato, with a soft throat tone, a little breath, and five vowel resonances for soprano and alto "aah". Change `CHOIR_VOL` in `js/instruments.js` to make it louder or softer.
There is no audio file and no copyright issue. It fades in quietly (volume 0.3), stops after 3 minutes, and starts muted for people who turn on "reduce motion".

To change the tune, edit `MELODY` (notes as MIDI numbers, with lengths in beats; one loop is 8 bars of 4 beats) and `ROOTS` (one khim note per bar) in `js/music.js`.

To use a real track instead:

1. Download a royalty-free track, for example from [Pixabay Music](https://pixabay.com/music/) (free under the [Pixabay Content License](https://pixabay.com/service/license-summary/), no credit needed). Never use a copyrighted song.
2. Keep it under 1.5 MB (a 1–2 minute mp3 at 96–128 kbps) and save it as `assets/music.mp3`.
3. In `js/music.js`, set `const MUSIC_FILE = '/assets/music.mp3';`
4. Write the track name, artist and license link here in the README.

## Why the link looks trustworthy

Students should feel safe tapping the link, so:

- The Telegram preview has a proper picture, title and description with the organisation's name (Open Graph tags + `assets/og-image.png`)
- The page shows "Child's Dream Cambodia · RUPP Scholar Team" in the header and the footer, with a Telegram contact
- **It only asks for a name.** It never asks for passwords, phone numbers, money or other personal data. Real scams usually ask for one of those.
- Under the name box, one short line says the name is only used to record attendance
- Security headers in `vercel.json`: `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`
- HTTPS everywhere (Vercel does this automatically)

The footer links to https://t.me/TunSopheak for questions.

### Refresh Telegram's cached preview

Telegram caches link previews. After you change the title, description or picture:

1. Open [@WebpageBot](https://t.me/WebpageBot) in Telegram
2. Send it the link `https://rupp-monthly-meeting.vercel.app/`
3. It shows the new preview. Now paste the link in the group.

You can also check the tags at https://www.opengraph.xyz.

### Custom domain (optional)

A short domain (for example `meeting.yourteam.org`) looks even more official than `*.vercel.app`.
Add it in Vercel → project → Settings → Domains. Then update the URLs in the `og:` tags, `canonical` and `site` in `meeting.js`.

## Privacy note

The page only asks for a name. Opens, RSVPs and reasons are only visible on the password-protected admin page.
