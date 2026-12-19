---
name: ui-heaven
description: "UI heaven: a set of ten high-craft UI transitions (toggle squash, hold to confirm, magnetic button, tap pill glide, skeleton handoff, button to progress, origin aware menu, search expand, velocity tilt, liquid heart) as drop-in CSS and JS for any web project. Use when the user says \"UI heaven\", asks for \"the UI upgrades\", \"high-craft transitions\", micro-interactions or polish on a web app, in any project."
---

# UI heaven

Ten transitions that make a web app feel made with care. The working code is in `assets/`:

- `assets/ui-heaven.css`: all ten, driven by `data-uh-*` attributes. Colours are `--uh-*` tokens at the top.
- `assets/ui-heaven.js`: no dependencies, about 21 KB unminified. Exposes `window.UIHeaven`.
- `assets/demo-standalone.html`: all ten on one page, CSS and JS inlined, so it opens anywhere (the browser pane will not load the separate files). Show it to the user before building anything.
- `assets/demo.html` + `assets/build-demo.py`: the demo's source. After changing the CSS or JS, run `python -I build-demo.py` to rebuild the standalone copy.

Every pattern is a progressive enhancement: without the script, each control still does its plain job (a checkbox is a checkbox, a submit button submits).

## The ten

| # | Pattern | Markup | What it does | Usually fits |
|---|---|---|---|---|
| 1 | Toggle squash | `<input type="checkbox" data-uh-toggle>` | Switch whose knob stretches on press, springs across | On/off settings |
| 2 | Hold to confirm | `<button data-uh-hold="1200" data-uh-done="Locked">` | Must be held; fills, then submits its form, follows its link or fires `uh:confirm` | Lock, delete, close, send to payroll |
| 3 | Magnetic button | `<button data-uh-magnetic="80">` | Leans toward the pointer | One hero call to action on a marketing page |
| 4 | Tap pill glide | `<div data-uh-pills>` around buttons or links; `data-uh-pills="line"` for an underline | A pill (or underline) slides to the chosen tab; fires `uh:select`. Restyle `.uh-pill` as an outline for card tabs | Tabs, segmented filters, steps that switch in place |
| 5 | Skeleton handoff | `<div data-uh-skeleton data-uh-loading><div class="uh-real">…</div></div>`, or `<span class="uh-bone">` where one value goes | Pulsing bars, then rows fade in one after another. `UIHeaven.handoff(el)`, `data-uh-src="url"`, or `UIHeaven.reveal(el)` after the project swaps content in itself | Slow lists, counts, dashboards |
| 6 | Button to progress | `<button data-uh-progress data-uh-done="Ready">`, or `<a href data-uh-progress>` for a download | Collapses into a progress bar, then shows the result. `UIHeaven.progress(btn, promise)`. A link is fetched and saved under the server's file name | Long saves, imports, exports |
| 7 | Origin aware menu | `<button data-uh-menu-for="id">` + `<div id="id" data-uh-menu hidden>` | Menu grows out of the corner nearest its button, flips up near the bottom. For a panel the project places and animates itself: `panel.style.transformOrigin = UIHeaven.origin(panel, trigger)` | Row menus, help panels, pop-overs |
| 8 | Search expand | `<form data-uh-search data-uh-key="/"><button>…</button><input></form>` | Icon grows into a search box; `/` focuses it; Escape closes | Top-bar search |
| 9 | Velocity tilt | `data-uh-tilt` (rotate only) or `data-uh-tilt="drag"` | Card tilts with how fast it is dragged. Uses `rotate`/`translate`, so it sits on top of a drag library | Kanban cards, sortable lists |
| 10 | Liquid heart | `<button data-uh-heart aria-label="Favourite">` | Heart fills with liquid and pops; fires `uh:change` with `{ on }` | Favourite, star, like |

## How to use it in a project

1. **Read the project first.** Find its stack (plain HTML/PHP, React, Vue, Svelte), its CSS tokens (colours, radius, motion), its CSP (no inline scripts? no CDNs?), and where its own CSS and JS live.
2. **List candidates.** Search the project for each pattern's "usually fits" places: checkboxes used as settings, destructive or final buttons, tab bars, slow-loading regions, long actions, dropdown menus, search boxes, draggable items, favourite or star buttons.
3. **Decide fit before building.** Give the user a short table: each of the ten, Fits / Skip / Maybe, the exact screens, and why. Defaults:
   - Skip **magnetic** in work tools and forms: a moving target is harder to hit. Keep it for one hero button on a marketing page.
   - Skip **velocity tilt** unless something is already dragged.
   - **Liquid heart** only where a favourite or star already exists.
   - **Hold to confirm** only for actions that are hard to undo; never for everyday saves.
4. **Show it before building.** Open `assets/demo-standalone.html` for the user (copy it into the project folder first if the browser pane must reach it, and delete the copy after) (or redraw the chosen ones inline) and wait for their go-ahead. Never restyle a whole app in one go.
5. **Install.**
   - Plain HTML, PHP, server-rendered: copy `ui-heaven.css` and `ui-heaven.js` into the project's asset folder (no CDN), link them once in the layout, map `--uh-*` to the project's tokens in its own stylesheet, then add `data-uh-*` attributes to the chosen elements. For HTML added later (fetch, modals), call `UIHeaven.init(container)`.
   - React, Vue, Svelte: port the chosen patterns into the project's own components or hooks, keeping the same timings and easing (`--uh-spring: cubic-bezier(.3,1.3,.5,1)`, glide .38 s, hold 1.2 s, menu .28 s). Do not ship the vanilla script next to a framework that owns the DOM.
   - Only ship the patterns that were chosen; delete the rest from the copied files.
6. **Check what the project already styles.** Its own `input[type=checkbox]`, `button:active` or `transition` rules can fight these, and so can guards (a cap on tick box width will squash a switch). `ui-heaven.css` usually loads after the project's stylesheet, so an override there needs the attribute in its selector (`.tabs[data-uh-pills] .uh-pill`). Fix in the project's stylesheet, not with `!important` piles. Read the project's rules on downloads before using a download link: the fetch-and-save path uses the `download` attribute on a blob. Look at the live design, not the oldest rule: tabs restyled as cards want a gliding outline, not an underline.
7. **Prove it.** Open the real pages, click every changed control with mouse and keyboard, check a phone-width view, and turn on reduced motion. Add whatever guard the project uses (a test that the attributes render, a lint). Report what was checked and what was not.

## Rules that always hold

- **Reduced motion:** the CSS turns animation off under `prefers-reduced-motion`; magnetic and tilt switch off in the script. Hold to confirm still needs the hold: it is a safety check, not decoration.
- **Keyboard:** hold to confirm works by holding Space or Enter; menus close on Escape and return focus; search opens with its key.
- **Screen readers:** hold buttons say "Press and hold to confirm"; menus set `aria-expanded`; pills set `aria-pressed` or `aria-selected`; skeletons set `aria-busy`; the heart uses `aria-pressed`. Give icon-only buttons an `aria-label`.
- **Never hide meaning in motion.** Every state the motion shows (locked, done, selected) is also shown in text or colour.
- **Flat and quiet:** no gradients, glows or shadows beyond what the project already uses. Motion is the upgrade, not decoration.
- `data-uh-src` puts fetched HTML into the page: only point it at the project's own trusted endpoints.
