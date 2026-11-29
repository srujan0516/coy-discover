# Coy Discover
A mobile-first discovery tab for a single demo user. Home is intentionally blank. Discover includes swipeable profile cards and a mutual matches list.

## Run locally
Install Node.js 22.13 or later. From the project directory run:
```sh
npm ci
npm test
npm start
```
Open http://localhost:3000. No credentials or external services are required. All portraits and fonts are included.

## Quick demo
On a fresh database, pass Ananya and like Kabir. Open Matches and refresh. Kabir stays in Matches and both profiles disappear from the feed. On mobile, drag a card left or right. Desktop users can use Pass and Like. After the last swipe, the feed displays an empty state.

## Backend
React 18, Express and SQLite. GET /feed returns public fields for unseen profiles. POST /swipe accepts a JSON object such as `{"id":2,"decision":"like"}` and returns a matched boolean. Decisions are like or pass. Invalid inputs return 400 and repeated swipes return 409. GET /matches returns mutual likes only. SQLite enforces one decision per profile. The matches query joins outgoing likes to private incoming likes. Demo fixtures represent a single local user, and are not production user data.

The server creates data/discover.sqlite on first launch. To start a new demo, stop the server and move this file aside. Tests use a separate temporary database.

## Artwork
Notionists avatar illustrations by Notionists via DiceBear, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Local portraits were generated using generate-art.js. DM Sans is distributed under the SIL Open Font License included in public/font-license.txt.
