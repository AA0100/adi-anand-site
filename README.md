# Adi Anand · personal site

Static, single-page site for the public profile of Adi Anand. No build step, no
framework, no dependencies, no analytics. Works from any static host, including
GitHub Pages.

## Files

| File | What it holds |
|---|---|
| `index.html` | Shell: top bar, honesty strip, sections, drawer, palette, keyboard sheet, coach cards, orb |
| `styles.css` | Tokens (`UI_UX_MANDATE.md` §3), two theme families × two modes, components, motion |
| `app.js` | Rendering, ten procedural canvas artifacts, timeline dock with replay, drawer, palette, tour, persona, scripted navigator |
| `data.js` | Every word on the page. Edit this file to change content. |
| `assets/adi.webp` | Portrait with the studio background removed |
| `_shots/` | Screenshots from the last review |

## Edit the content

Open `data.js`. Each block is a plain object:

- `profile` · name, claim, lead, email, LinkedIn, location, `updated` date.
- `kpis` · the six tiles under the hero. Each carries a `src` tag: `CV`, `R&D`, `SoW` or `PUB`.
- `personas` · four start-here cards. A persona changes suggestions and the order of attention, never the data.
- `disciplines` · the fusion rows. `level` is `[low, mid, high]` as a fraction; it is drawn as a spread bar and labelled self-assessed.
- `capabilities` · chip groups.
- `products` · one card per system. `art` picks the visual: `fan pulse prism voxel layers lattice satmap tree wave constellation`. `status` is one of `BUILT MVP PROTOTYPE POC DESIGN R&D`. `evidence` entries carry a `src` tag.
- `ip`, `doctrine`, `papers`, `inPrep`, `clients`, `timeline`, `focusPhases`, `education`, `certifications`, `awards`.
- `faq` · the scripted navigator. Keys are matched against the question; the answer links to a section or product. No model runs.
- `tour` · coach-card steps.

Writing voice follows `.github/skills/presentation-style-guide/SKILL.md`.

## Run locally

```powershell
cd Website
py -m http.server 8787
```

Open http://127.0.0.1:8787/. Any static server works; the page also opens from `file://`
except that the portrait preloads from a relative path, which browsers allow.

## Publish on GitHub Pages

1. Push with `pwsh -File _MasterHub\gitsync\gitsync.ps1 -Mode Push -Only adi-anand-site`.
2. The gitsync script creates the repo **private**. Pages on a private repo needs a paid plan,
   so set the repo to public: `gh repo edit AA0100/adi-anand-site --visibility public --accept-visibility-change-consequences`.
3. Enable Pages from the `main` branch root: `gh api -X POST repos/AA0100/adi-anand-site/pages -f "source[branch]=main" -f "source[path]=/"`.
4. The site is served at `https://aa0100.github.io/adi-anand-site/`. For a custom domain add a
   `CNAME` file with the domain and point DNS at GitHub Pages.

`.nojekyll` is present so Pages serves the files as they are.

## Keyboard

`Ctrl+K` palette · `?` shortcuts · `T` tour · `A` navigator · `M` mode · `R` replay the career ·
`1` to `8` jump to a section · `Esc` closes the top layer.

## UI mandate

The page adopts `UI_UX_MANDATE.md` as a floor: tokens only, night and paper families with a mode
button, start-here hero with persona cards, honesty strip and status footer, a source tag on every
number, a selection drawer with verbs on every clickable entity, a timeline dock with replay,
uncertainty drawn as spread bars and a P10/P50/P90 fan, the human-factors colour rule, CSS swirl
orb, `Ctrl+K`, `?`, tour, focus rings, `Escape` handling and reduced motion. No agents run on the
page, so there is no `Stop all` button; the navigator is scripted and says so.

## Privacy

The phone number and the office address from the CV are not on the site. Contact is the personal
email and LinkedIn. Nothing is sent anywhere; theme, mode and persona stay in `localStorage`.
