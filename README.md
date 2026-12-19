# UI heaven

Ten small, careful UI transitions as drop-in CSS and JavaScript, packaged as a [Claude Code](https://claude.com/claude-code) skill.

| # | Transition | What it does |
|---|---|---|
| 1 | Toggle squash | A switch whose knob stretches when pressed and springs across |
| 2 | Hold to confirm | The button must be held until it fills, for actions that are hard to undo |
| 3 | Magnetic button | Leans towards the pointer |
| 4 | Tap pill glide | A pill, underline or outline slides to the chosen tab |
| 5 | Skeleton handoff | Pulsing bars, then the real rows fade in one after another |
| 6 | Button to progress | A button collapses into a progress bar, then shows the result |
| 7 | Origin aware menu | A menu grows out of the corner nearest its button |
| 8 | Search expand | A search icon grows into a box; `/` opens it |
| 9 | Velocity tilt | A card tilts with how fast it is dragged |
| 10 | Liquid heart | A heart fills with liquid and pops |

No dependencies. Every transition is driven by a `data-uh-*` attribute, and every control still works without the script. Reduced motion, keyboard use and screen readers are handled.

## Try it

Open `assets/demo-standalone.html` in a browser.

## Use it in a page

```html
<link rel="stylesheet" href="ui-heaven.css">
<script src="ui-heaven.js" defer></script>

<input type="checkbox" data-uh-toggle>
<button data-uh-hold="1200" data-uh-done="Deleted">Delete</button>
```

Map the `--uh-*` colour tokens at the top of `ui-heaven.css` to your own. `SKILL.md` lists every attribute and the `window.UIHeaven` API.

## Install as a Claude Code skill

Copy this folder to `~/.claude/skills/ui-heaven/`. Then ask Claude for "UI heaven" or "the UI upgrades" in any project. It reads the project, suggests where each transition fits, shows the demo, and adds only the ones you choose.

## Licence

MIT. See `LICENSE`.
