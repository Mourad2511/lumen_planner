# Lumen — liquid glass planner

A daily planner and routine tracker with a "liquid glass" look. It's plain HTML, CSS and JavaScript, with no build step and no dependencies (only the Outfit font from Google Fonts).

The app starts empty, like a fresh install. A short welcome asks for a first name and language. Each empty section offers a few one-click ideas so people know what to add. Everything can be edited and deleted, and every action can be undone.

## Sections
- **Today**: greeting, a pebble stack that fills in as you complete things, a week strip with progress rings, Work/Fitness/Self-care summaries, the day's schedule (with a "Now" marker), trackers (water, mood, energy and your own), today's care routine, coming up, reminders, habits (7-day dots and streaks), intentions and day notes
- **Work**: day and week agenda, priorities, carried-over tasks, next 7 days, drag tasks between days
- **Calendar**: month grid with events, completion ring and mood dot per day, monthly highlights
- **Groceries**: shopping lists and a weekly meal plan (copy last week, send ingredients to a list)
- **Care**: two sub-tabs
  - Routine: per-weekday routines with your own sections (Morning, Night, Beard, Hair…), step ideas, swap with an alternative, drag to reorder, copy a day to other days
  - Products: your shelf by editable category, To buy / In use, a shopping strip, search
- **Fitness**: weekly goal ring, minutes chart, activity mix, quick add
- **Notebook**: pages, rich text, checklists, and a drawing layer (pencil, marker, eraser); lined, dotted or plain paper
- **Money**: what's left this month, daily budget, editable income, expenses and bills (bill templates start at "to set"), editable categories, category breakdown, spending by week, year view
- **Goals**: weekly and monthly goals measured automatically (water days, tasks, habits %, sport minutes, perfect days, good-mood days, spend at most, save at least, or a custom counter), trophies, and a week / month recap with quick wins and what to improve
- **Rules**: rule of the day plus your personal rules (drag to reorder)

## Extras
- Reminders for events and tasks: the day before, the morning of, 2 h / 1 h / 30 min / 15 min before, or a custom time. They show as a banner with a bell sound, land in a notification center (bell icon), and can also appear as phone/computer notifications. Without a server, a fully closed app can't ring, so missed reminders appear when you come back.
- Calendar sync: import a .ics file (Google, Outlook, Apple), subscribe to a calendar link (when the provider allows browser access), or connect Google Calendar directly with your own OAuth client ID. Lumen events can be exported as .ics.
- Calm generative background music and the bell are synthesized with Web Audio (no audio files). Both can be muted.
FR/EN, light/dark, command palette (Ctrl K), global undo/redo (top-bar buttons, Ctrl Z / Ctrl Y, and Undo in toasts), focus timer with adjustable focus / short break / long break durations, confetti on a 100% day, keyboard shortcuts (1–9, D, T, F, ←/→, ?), JSON backup export and import, and links to each tab (`#money`, `#calendar`, …).

Data is saved in the browser (localStorage). Nothing is sent anywhere.

## Run locally
Open `index.html` directly, or serve the folder:

```
python -m http.server 5178
```

## Host it
Upload the folder as-is to any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages). `index.html` is the entry point.

## Install on a phone
Lumen is a PWA (`manifest.webmanifest` + `sw.js`): once hosted over HTTPS it can be installed and works offline.
- iPhone (Safari): Share → Add to Home Screen
- Android (Chrome): menu ⋮ → Install app
- On mobile the tabs move to a bottom bar and forms open as bottom sheets.
