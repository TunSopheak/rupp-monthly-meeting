# RUPP Monthly Meeting

Meeting notice page for the CDCO RUPP Scholar Team (Child's Dream Cambodia).
Live at https://rupp-monthly-meeting.vercel.app. Vercel deploys automatically on every push to `main`.

What the page does:

- Asks "who are you?" once (name picker from `members.json`), then shows the envelope
- Records who opened it (`/api/track`) and who will come (`/api/rsvp`)
- Plays a soft music box tune after the envelope is tapped (🔊/🔇 button in the corner)
- Countdown, "add to calendar" and share buttons
- `/admin.html` shows the results (password protected)

## Files

| File | What it is |
| --- | --- |
| `index.html` | The notice page (HTML, CSS and JS in one file) |
| `meeting.js` | **The meeting details**: ID, title, start/end time, place, calendar description |
| `members.json` | The scholar list for the name picker and the admin table |
| `admin.html` | Results page for the organiser |
| `api/` | Vercel Functions: `track`, `rsvp`, `admin`, `ics` |
| `assets/og-image.png` | The picture Telegram shows in the link preview |
| `scripts/` | Makes the preview picture and icons (not deployed) |

## Every month: change the meeting

1. **`meeting.js`**: update the `MEETING` object:
   - `id`: the meeting date, e.g. `'2027-01-10'`. All data is saved under `meeting:<id>`, so a new ID starts with empty results.
   - `title`, `start`, `end` (Phnom Penh time, keep the `+07:00`), `location`, `description`
   - The countdown, the Google/Outlook links and `/meeting.ics` all read from this, so you only change it here.
2. **`index.html`**: update the text people read:
   - The info cards (date, time, place, facilitators)
   - The agenda list (`<ol class="agenda">`)
   - The envelope label (`ប្រជុំខែធ្នូ ✨`) and the signing date (`ភ្នំពេញ ថ្ងៃទី...`)
   - `<title>`, `description`, `og:title`, `og:description`, `twitter:title`, `twitter:description`
3. **Preview picture**: edit the text in `scripts/og-image.html`, then run:
   ```bash
   node scripts/make-images.mjs
   ```
   It uses the Chrome already on your computer (set `CHROME_PATH` if it can't find it). Open `assets/og-image.png` and check that the Khmer text looks right.
4. **`members.json`**: add or remove scholars. Format:
   ```json
   [{ "name": "ទុន សុភ័ក្ខ", "year": 4 }]
   ```
5. Push:
   ```bash
   git add .
   git commit -m "Meeting notice for 10 Jan 2027"
   git push
   ```
6. Refresh the Telegram preview (see below) before you send the link.

### Reset data for a new month

Changing `MEETING.id` is the reset: the new month starts at zero and the old month's data stays under its old key.
Old data deletes itself after about 4 months. To delete it sooner, open the database in Upstash
(Vercel → Storage → your database → Open in Upstash → Data Browser) and delete the keys that start with `meeting:<old id>`.

To clear a test answer during the same month, delete the field (the person's name) in the hash `meeting:<id>:rsvp` or `meeting:<id>:views`.

## See the results

Open https://rupp-monthly-meeting.vercel.app/admin.html and enter the admin password.

- Summary: total members, opened, coming, can't come, no answer yet
- "Not opened yet" and "no answer yet" lists, so you know who to remind
- **Copy reminder list** copies a ready message to paste into the Telegram group
- **Export CSV** downloads everything (opens fine in Excel and Google Sheets, Khmer included)
- People who typed a name under "ផ្សេងៗ" show at the bottom of the table marked `ក្រៅបញ្ជី`. If one of them is really a member with a different spelling, fix `members.json`.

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

The default tune is a short music-box melody written for this page and played with the Web Audio API.
There is no audio file and no copyright issue. It fades in quietly (volume 0.3), stops after 3 minutes, and starts muted for people who turn on "reduce motion".

To use a real track instead:

1. Download a royalty-free track, for example from [Pixabay Music](https://pixabay.com/music/) (free under the [Pixabay Content License](https://pixabay.com/service/license-summary/), no credit needed). Never use a copyrighted song.
2. Keep it under 1.5 MB (a 1–2 minute mp3 at 96–128 kbps) and save it as `assets/music.mp3`.
3. In `index.html`, set `const MUSIC_FILE = '/assets/music.mp3';`
4. Write the track name, artist and license link here in the README.

## Why the link looks trustworthy

Students should feel safe tapping the link, so:

- The Telegram preview has a proper picture, title and description with the organisation's name (Open Graph tags + `assets/og-image.png`)
- The page shows "Child's Dream Cambodia · RUPP Scholar Team" on the first screen, in the header and in the footer, with a contact line
- **It only asks for a name.** It never asks for passwords, phone numbers, money or other personal data, and the footer says so. Real scams usually ask for one of those.
- Before the picker, the page says the name is recorded and why
- Security headers in `vercel.json`: `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`
- HTTPS everywhere (Vercel does this automatically)

Remember to put your real Telegram username in the footer link in `index.html` (search for `your_telegram_username`).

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

`members.json` is public (the picker needs it), so it should contain only names and years.
Opens, RSVPs and reasons are only visible on the password-protected admin page.
