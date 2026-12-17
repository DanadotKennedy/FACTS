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
- **Scenario clock (top right):** day of week and incident time, starting at the dispatch time and running with the timer. Set the day with `day: 'Tuesday'` under `dispatch` in `scenario.js`; leave it out and each run (and each reset) gets a random day.
- **Timer:** tap `45s` to switch to a `2:00` real-time drill. CAD updates drop in automatically at the time set in the scenario.
- **Live units:** when the timer runs, units go Dispatched → Enroute → On scene and their ETAs count down. Most units go enroute on their own within 90 s of dispatch; tankers stay Dispatched until you tap them (or the scenario scripts them with `{ enroute: 150 }`). Tap any unit for Enroute now / Delay +2 min / On scene / Out of service. On the photo stages, the top-left box shows the next unit due in.
- **Scenario Master extras (optional, per scenario):** `masterNotes` (folded-up notes at the top of Injects, not for the crew), `debriefNotes` (a reference answer at the bottom of the debrief), `aerialLocked: true` (aerial stays hidden until the 360 is opened), and `{ chance: 0.5 }` on a unit (coin flip each run whether it is staffed).
- **Call type changes:** a scenario can list `callChanges` (Fire Alarm → Structure Fire, MVC Bravo → Entrapment Delta, Structure Fire → Extinguished). Each fires by itself at a set time (`at: 90`) or with one tap in **Injects**. The call type, determinant and alarm level change on the MDT, a DISPATCH note drops into Comments, added units come in as Dispatched, and cancelled units drop off (`cancel: [...]` or `'all'`).
- **Run cards:** Standard / Reserve at the top. ✎ opens the reserve editor: tap ★ for first due, tap the status for OOS, − / + for ETA. Changes save on that computer, per incident. "Copy for scenario file" gives you text to paste into `scenario.js` to make it permanent for everyone.
- **Injects, 360°, Aerial, Debrief** are in the top bar. The debrief shows whether the crew opened the Caution tab and asked for the 360.
- **Share a scenario directly:** add `?inc=26-024116` to the page link (the page adds `&dept=fairview` itself; old links without it still work).
- **See drafts:** add `?drafts` to the page link. Draft scenarios show as `DRAFT ·` in the dropdown.

## Files

```
index.html  app.js  style.css      the engine (no department or scenario content in here)
data/positions.js                  generic prompts + debrief items for Officer, Driver, Firefighter
departments/index.js               the list of departments (one line each)
departments/fairview/              Fairview's scenario pack (self-contained)
    department.js                  department name + the list of its scenarios (draft flags here)
    26-024116/
        scenario.js                everything about this incident: address, run cards,
                                   MDT tabs, CAD, stage cues, prompts, 360, injects, debrief
        PHOTOS.md                  photo edit sheet (optional)
        turn.jpg apron.jpg arrival.jpg aerial.jpg     photos (see IMAGE-GUIDE.md)
departments/_scenario-template/    blank scenario + blank photo edit sheet to copy
```

Scenarios belong to the **department that runs them**, not the district the address is in (a Fairview drill on a Cary-area address still goes in `fairview/`). Within a department everything is keyed by **incident number**: the folder name, the photos' location, and saved reserve cards.

The engine never names a department. Department name, unit IDs and run cards all come from the department's folder, so a new department is a new folder plus one line in `departments/index.js`, with no engine code copied.

**Planned, not built:** each department folder is self-contained so it can later be locked with a shared department password (encrypted as a unit and decrypted in the browser), while the engine stays public.

## Adding a scenario

1. Copy `departments/_scenario-template` to `departments/<department>/<incident number>` (for example `departments/fairview/26-0751234`).
2. Fill in `scenario.js` (or have an AI do it; see below).
3. Add one line to that department's `department.js`, with `draft: true` while photos are pending.
4. Fill in `PHOTOS.md`, do the photo edits (in a batch with other drafts if you like), and drop the photos in the folder.
5. Promote: delete `draft: true` from the line. That's the only change needed.

### Adding a department

1. Make `departments/<id>/` (short, lowercase, for example `cary`) with a `department.js` copied from `departments/fairview/department.js`; change the name and empty the list.
2. Add one line to `departments/index.js`.

With more than one department the dropdown groups scenarios under each department's name.

### Low-typing way to fill in a scenario

Give an AI assistant the template plus only what it can't make up, and let it write the rest:

> Fill in this FACTS scenario.js template. Incident number: ___. Address: ___.
> Here is the run card (standard and reserve): [paste or photo of the card].
> Occupant / premise notes: ___.
> Make up realistic cross streets, CAD text, caller, priors, 360 findings, injects and stage cues for a [garage fire / bedroom fire / ...] at this kind of building, consistent with the photos. Add 1–2 address-specific prompts per position where this address has a real decision (spotting, line length, water supply, rescue). Keep the file format exactly the same.

## Putting it on GitHub Pages

Upload the whole folder to a repository, then Settings → Pages → deploy from the main branch. The page has no outside dependencies, so it also works offline from a laptop or USB stick.
