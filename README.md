# Syeda Shariya

A portfolio you walk through. Scrolling moves a camera along one path through a small 3D world, from a blush morning to a starry night: through the garden gate, into the writing room, past a greenhouse of skills, down a street where every project has its own place, up among the balloons, and out to a letterbox on a pier.

## Run it

```
npm install
npm run dev
```

`npm test` runs the unit tests, `npm run lint` lints, `npm run build` type-checks and builds to `dist`.

## Where things are

- `src/data/content.ts`: every fact on the site. Edit text here.
- `src/sections`: the cards, one `Stop` for each place on the walk.
- `src/world/route.ts`: where each place stands and how the camera travels between them.
- `src/world/places`: the 3D models, built in code. `projects.ts` has one model per project, matched by project `id`.
- `src/world/kit.ts`: the colours and shapes the models are made from.
- `src/world/journey.ts` and `engine.ts`: scroll position to camera, and the renderer.
- `src/components/demos`: the mini demos. The energy readings are simulated.
- `src/index.css`: page colours for day and evening, and the stationery cards.

Visitors whose device asks for reduced motion choose between the walk and a still version. Without WebGL the cards still work as a normal page.

## Add a project

1. Add it to `projects` in `src/data/content.ts`.
2. Add a model with the same `id` in `src/world/places/projects.ts`.

## Make it yours

| What | Where |
| --- | --- |
| Photo | Put it in `public/`, then set `media.photo` in `src/data/content.ts`, e.g. `'/photo.jpg'`. It hangs in the writing room |
| Event photos | Put them in `public/`, then list them in `media.eventPhotos`. They hang by the badminton court |
| Resume | Replace `public/Syeda-Shariya-Resume.pdf` |
| Contact form | Create a form at formspree.io, then set `VITE_FORMSPREE_ID` (see `.env.example`). Until then the form opens a filled-in email |

## Deploy

Import the repository in Vercel. It detects Vite, so no settings are needed. Add `VITE_FORMSPREE_ID` under Environment Variables and redeploy. Social preview links use the Vercel domain; set `SITE_URL` for a custom one.

## Credits

Built with React, Three.js, GSAP, Lenis, Motion, Chart.js, Floating UI and Lucide. Typefaces: Yeseva One and Figtree (SIL Open Font License). All 3D models are original.
