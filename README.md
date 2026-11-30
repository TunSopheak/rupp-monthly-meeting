# RUPP Monthly Meeting

Meeting notice page for the CDCO RUPP Scholar Team.

## How to update for a new meeting

Open `index.html` and change:

1. The info cards (date, time, place, facilitators)
2. The agenda list (`<ol class="agenda">`)
3. The countdown date in the script: `new Date('2026-12-06T08:00:00+07:00')`
4. The calendar times `DTSTART` / `DTEND` (UTC, so Phnom Penh time minus 7 hours)
5. The `<title>` and `og:` meta tags (what shows in the Telegram link preview)

Then:

```bash
git add .
git commit -m "Update meeting notice"
git push
```

Vercel deploys automatically after each push.
