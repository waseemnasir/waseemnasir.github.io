# Waseem Nasir, portfolio

A CV told by 1,000 dots: they open as a sphere, build a figure for each of eight skills, check in at nine, answer a search, draw every project, and end the day as a sphere again. Next.js (static export), GSAP, Lenis and a small WebGL2 renderer. There is no backend and no tracking.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run build      # writes the finished site to /out
npm run preview    # serves /out on http://localhost:4173
```

On Windows, stop the preview before building again, or the build cannot replace `/out`.

## Change the content

| What | Where |
| --- | --- |
| Skills, projects, jobs, awards, links, email, phone | `lib/content.ts` |
| The CV that people download | `cv/cv.html`. Run `npm run cv` to print it to `public/Waseem-Nasir-CV.pdf` (needs Chrome or Edge) |
| What the tooltips explain | `glossary` in `lib/content.ts`. A word is explained wherever it appears. Words in `basics` are explained in the CV's tool lists only |
| The text of each scene | `components/story/` |
| Colours, type and spacing | `app/globals.css` |
| What the dots do in each scene, and the backdrops | `lib/dots/scenes.ts` |
| The eight figures beside the CV | `lib/dots/skills.ts` |
| The pictures beside the projects | `lib/dots/shapes.ts` (plain SVG paths on a 100 × 100 board) |

A new project needs three things with the same `slug`: an entry in `lib/content.ts`, a drawing in `lib/dots/shapes.ts`, and a backdrop in `figures` in `lib/dots/scenes.ts`. Add `public/stills/<slug>.webp` too; it is shown in browsers without WebGL.

A new skill needs two things with the same `slug`: an entry in `skills` in `lib/content.ts`, and a figure in `lib/dots/skills.ts`.

Any element can have a tooltip: give it `data-tip="text"`. Add `data-tip-head` for a small heading, or `data-tip-follow` to make it trail the cursor.

## Where it lives

The site is at https://waseemnasir.github.io. Every push to `main` builds it again and publishes it on GitHub Pages (`.github/workflows/pages.yml`); it is live about two minutes later. The address is set in `.env.production`.

`/out` is plain HTML, CSS and JavaScript, so any other static host works too.

## How the dots work

`lib/dots/engine.ts` reads the scroll position every frame and gives each dot a target from the current scene, or a blend of two. The dots fly there on springs, so scrolling, hovering and changing page all use the same motion. People who ask for reduced motion get the same pictures standing still.

The typefaces are Libre Caslon Display, Imperial Script and Instrument Sans (SIL Open Font License, see `app/fonts`).
