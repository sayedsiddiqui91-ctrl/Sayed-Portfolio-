# Calibre 16: Sayed Siddiqui's portfolio

You scroll through the inside of a fine watch. Each of its sixteen layers carries one project. At the end every part closes into a finished watch that shows the visitor's real time.

Live: https://sayed-siddiqui.pages.dev (main, Cloudflare) and https://sayed-siddiqui.vercel.app (backup, Vercel)

- Run it: `npm install`, then `npm run dev` and open http://localhost:5190
- Build it: `npm run build` (the finished site is in `dist/`, ready for any static host)
- Edit words, links, order and contact details: `src/data.js`. 
- Jobs and skills in the career section: `career` and `skills` in `src/data.js`. The dial's hands follow the months you write there. `node tools/dial.mjs 716` takes a new picture of the dial if the watch changes.
- CV: `public/Sayed-Siddiqui-CV.pdf`. Photo: `public/sayed.webp`. Replace the files to update them. `tools/cv.py` is what added the second email.
- The watch: `src/watch.js`. The scroll journey: `src/main.js`.
- Plain version without 3D: add `?list` to the address. Visitors with reduced motion get it automatically.
- Checks (with the dev server running): `node tools/test.mjs ui plain fit career perf` and `node tools/cost.mjs`. Loading time and late frames: `node tools/smooth.mjs <address> [slow]`
- Put it online: `npm run build`, then `npx wrangler pages deploy --branch main` (Cloudflare) or `vercel deploy --prod` (Vercel)
