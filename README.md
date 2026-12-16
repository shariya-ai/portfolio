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
- `src/sections`: page sections.

Motion follows the device's reduced-motion setting until the visitor changes it on the site.

## Progress

- [x] 1. Setup, design system, navigation
- [ ] 2. Loader and hero
- [ ] 3. About, skills, projects
- [ ] 4. Experience, certifications, achievements, education, contact
- [ ] 5. Mobile, performance, accessibility, deploy
