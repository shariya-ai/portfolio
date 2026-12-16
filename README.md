# Power Up Shariya

Portfolio of Syeda Shariya. The page is an energy grid: it starts dormant, and a current follows the scroll and switches on each section.

## Run it

```
npm install
npm run dev
```

`npm test` runs the unit tests, `npm run lint` lints, `npm run build` type-checks and builds to `dist`.

## Where things are

- `src/data/content.ts`: every fact on the site. Edit text here.
- `src/index.css`: colours, glass, clay and power states, for dark and light.
- `src/components/current`: the current line, the grid charge and the spark cursor.
- `src/components/nav`: dock, mobile menu and command palette.
- `src/components/core`: the 3D energy core, the only WebGL scene.
- `src/components/demos`: the three project demos.
- `src/sections`: page sections.

Motion follows the device's reduced-motion setting until the visitor changes it on the site.

## Make it yours

| What | Where |
| --- | --- |
| Photo | Put it in `public/`, then set `media.photo` in `src/data/content.ts`, e.g. `'/photo.jpg'` |
| Event photos | Put them in `public/`, then list them in `media.eventPhotos`. They replace the dome's text tiles |
| Resume | Replace `public/Syeda-Shariya-Resume.pdf` |
| Contact form | Create a form at formspree.io, then set `VITE_FORMSPREE_ID` (see `.env.example`). Until then the form opens a filled-in email |

## Deploy

Import the repository in Vercel. It detects Vite, so no settings are needed. Add `VITE_FORMSPREE_ID` under Environment Variables and redeploy. Social preview links use the Vercel domain; set `SITE_URL` for a custom one.

## Credits

Built with React, GSAP, Lenis, Motion, anime.js, React Three Fiber, Chart.js, Floating UI and Lucide. The splash cursor and dome gallery are original code inspired by React Bits.
