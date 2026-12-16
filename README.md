# FACTS: First Arriving Company Tactical Scenarios

A tabletop drill page for the first-due engine company. The crew sees the MDT, then three photos (the Turn, the Apron, Arrival). At each stage, the Officer, Driver and Firefighter each get prompts to answer out loud.

## Running a drill

A plain-language guide for crews and Scenario Masters is in `guide.html` (the **Guide** button on the top bar).

Open `index.html` (double-click works, so does GitHub Pages). Pick the scenario from the dropdown at the top left.

| Key | Does |
|---|---|
| ← / → | Previous / next stage |
| Space | Start / pause the timer |
| 1 / 2 / 3 / A | Show prompts for Officer / Driver / Firefighter / All |
| P | Hide or show the prompt panel (photo full-width for a projector) |
| Esc | Close any popup |

- **Prompts:** tap a question to show what a good answer covers. Prompts marked "This address" come from the scenario; the rest are generic and show on every scenario.
- **Timer:** tap `45s` to switch to a `2:00` real-time drill. CAD updates drop in automatically at the time set in the scenario.
- **Live units:** when the timer runs, units go Dispatched → Enroute → On scene and their ETAs count down. Most units go enroute on their own within 90 s of dispatch; tankers stay Dispatched until you tap them (or the scenario scripts them with `{ enroute: 150 }`). Tap any unit for Enroute now / Delay +2 min / On scene / Out of service. On the photo stages, the top-left box shows the next unit due in.
- **Scenario Master extras (optional, per scenario):** `masterNotes` (folded-up notes at the top of Injects, not for the crew), `debriefNotes` (a reference answer at the bottom of the debrief), `aerialLocked: true` (aerial stays hidden until the 360 is opened), and `{ chance: 0.5 }` on a unit (coin flip each run whether it is staffed).
- **Call type changes:** a scenario can list `callChanges` (Fire Alarm → Structure Fire, MVC Bravo → Entrapment Delta, Structure Fire → Extinguished). Each fires by itself at a set time (`at: 90`) or with one tap in **Injects**. The call type, determinant and alarm level change on the MDT, a DISPATCH note drops into Comments, added units come in as Dispatched, and cancelled units drop off (`cancel: [...]` or `'all'`).
- **Run cards:** Standard / Reserve at the top. ✎ opens the reserve editor: tap ★ for first due, tap the status for OOS, − / + for ETA. Changes save on that computer, per incident. "Copy for scenario file" gives you text to paste into `scenario.js` to make it permanent for everyone.
- **Injects, 360°, Aerial, Debrief** are in the top bar. The debrief shows whether the crew opened the Caution tab and asked for the 360.
- **Share a scenario directly:** add `?inc=26-024116` to the page link.

## Files

```
index.html  app.js  style.css      the page (no scenario content in here)
data/positions.js                  generic prompts + debrief items for Officer, Driver, Firefighter
scenarios/index.js                 the list of scenarios in the dropdown
scenarios/26-024116/
    scenario.js                    everything about this incident: address, run cards,
                                   MDT tabs, CAD, stage cues, prompts, 360, injects, debrief
    turn.jpg apron.jpg arrival.jpg aerial.jpg     photos (see IMAGE-GUIDE.md)
scenarios/_template/scenario.js    blank scenario to copy
```

Everything is keyed by **incident number**: the folder name, the photos' location, and saved reserve cards.

## Adding a scenario

1. Copy `scenarios/_template` to `scenarios/<incident number>`.
2. Fill in `scenario.js` (or have an AI do it; see below).
3. Add one line to `scenarios/index.js`.
4. Drop the photos in the folder.

### Low-typing way to fill in a scenario

Give an AI assistant the template plus only what it can't make up, and let it write the rest:

> Fill in this FACTS scenario.js template. Incident number: ___. Address: ___.
> Here is the run card (standard and reserve): [paste or photo of the card].
> Occupant / premise notes: ___.
> Make up realistic cross streets, CAD text, caller, priors, 360 findings, injects and stage cues for a [garage fire / bedroom fire / ...] at this kind of building, consistent with the photos. Add 1–2 address-specific prompts per position where this address has a real decision (spotting, line length, water supply, rescue). Keep the file format exactly the same.

## Putting it on GitHub Pages

Upload the whole folder to a repository, then Settings → Pages → deploy from the main branch. The page has no outside dependencies, so it also works offline from a laptop or USB stick.
