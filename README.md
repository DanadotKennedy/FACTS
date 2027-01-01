# FACTS: First Arriving Company Tactical Scenarios

A tabletop drill page for the first-due engine company. The crew sees the MDT, then three photos (the Turn, the Apron, Arrival). At each stage, the Officer, Driver and Firefighter each get prompts to answer out loud.

## Home page

`index.html` is the front page: a searchable scenario list, fGOATS, and the picture tools. The list comes from each `department.js`, so a new scenario shows up by itself and drafts stay hidden. Each tool also has its own link to share (`smoke.html`, `unify.html`, `batch.html`). Scenario links from before the home page existed (`index.html?inc=...`) still open the right scenario.

The image kit download is `downloads/facts-image-kit.zip`. Replace that file when the kit changes.

## Running a drill

A plain-language guide for crews and Scenario Masters is in `guide.html` (the **Guide** button on the top bar).

Open `index.html` (double-click works, so does GitHub Pages) and pick a scenario. Inside FACTS, the dropdown at the top left switches scenarios and the red **FACTS** tag goes back to the home page.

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

## fGOATS (rough first version)

fGOATS, (fire)Ground Operations And Tactics Simulator, picks up where FACTS stops: more views (all four sides, front door, adjacent room, fire room) and a fire that changes with what the crew does. Scenarios that have a script show **Continue in fGOATS** on the FACTS top bar. Only 26-297696 (Grandbridge) has one so far, and its pictures are drawn placeholders.

1. The page that opens is the **crew's screen**. Project or share it.
2. Tap **Open Scenario Master window** and drag that window to your own screen. Allow pop-ups if the browser asks. With only one screen, use **Try it on one screen**.
3. Before you start, **Set up before you share** picks which events you tap, which run by themselves on the clock, and which are off.
4. Tap **Start**, then tap what the crew does or what the fire does. **Undo** takes back a wrong tap.

Both windows must be in the same browser on the same computer. There is no server.

A scenario's script is `tactics.js` in its folder (the notes at the top explain the format), plus `tactics: true` on its line in `department.js`. To replace a drawing with a real photo, put the photo in the scenario folder and add it to that angle: `photos: { growing: 'c-growing.jpg' }`.

## Files

```
index.html  home.js  home.css      home page (sample pictures in home/)
facts.html  app.js  style.css      the FACTS engine (no department or scenario content in here)
fgoats.html  fgoats.js  fgoats.css  the fGOATS engine
fgoats-scenes.js                   fGOATS placeholder drawings
data/positions.js                  generic prompts + debrief items for Officer, Driver, Firefighter
departments/index.js               the list of departments (one line each)
departments/fairview/              Fairview's scenario pack (self-contained)
    department.js                  department name + the list of its scenarios (draft flags here)
    26-024116/
        scenario.js                everything about this incident: address, run cards,
                                   MDT tabs, CAD, stage cues, prompts, 360, injects, debrief
        tactics.js                 fGOATS script (optional)
        PHOTOS.md                  photo edit sheet (optional)
        turn.jpg apron.jpg arrival.jpg aerial.jpg     photos (see IMAGE-GUIDE.md)
        thumb.jpg                  small copy of turn.jpg, 640 x 360, for the home page (optional)
departments/_scenario-template/    blank scenario + blank photo edit sheet to copy
```

Scenarios belong to the **department that runs them**, not the district the address is in (a Fairview drill on a Cary-area address still goes in `fairview/`). Within a department everything is keyed by **incident number**: the folder name, the photos' location, and saved reserve cards.

The engine never names a department. Department name, unit IDs and run cards all come from the department's folder, so a new department is a new folder plus one line in `departments/index.js`, with no engine code copied.

**Planned, not built:** each department folder is self-contained so it can later be locked with a shared department password (encrypted as a unit and decrypted in the browser), while the engine stays public.

## Unifier (outside photos)

`unify.html` gives every outside photo of an address the same sky, light and color. Double-click it, no internet needed, and photos never leave the computer. It only recolors, so the house and street cannot change shape.

1. Drop in all the outside photos of one address, clean ones without smoke if you have them.
2. Pick a look: **Overcast**, **Clear day**, **Storm coming**, **Dusk** or **Night**. Or press **Match the rest to this** under the photo you like best.
3. If the sky is wrong somewhere, press **Enlarge** and paint it with **This is sky** or **Not sky**. If the photo already has smoke, paint it with **Smoke**.
4. **Save them all** gives a zip, such as `turn-overcast.jpg`.

Overcast hides the most differences. Hard sun shadows get softer but do not go away, and roads stay wet or dry as they were. Night photos cannot be turned into day.

## Batch photos (fire and smoke on outside photos)

`batch.html` plans photo edits at home, so a rented card only runs while it is working. Nothing is uploaded from the page.

1. **Plan:** add the clean photos for each address, pick the edits and how many tries of each, and press **Make the batch**. The plan stays in the browser, so you can build it over several days.
2. **On the card:** upload the zip and run the command the page shows. Opened from the website, the zip already holds the image kit. Opened by double-click, upload `facts-image-kit.zip` too.
3. **Pick:** open the results zip, click through the tries and choose one for each photo. **Keep as an extra** saves others as well, such as later stages for fGOATS.
4. **Save my picks** gives a zip with a folder for each incident number, holding `turn.jpg`, `apron.jpg`, `arrival.jpg` and the home page's `thumb.jpg`. Unzip it into the department's folder.

The page lists edits by their names in the kit's `prompts.csv`. If you rename one there, change `PRESETS` in `batch.html` too.

## Smoke tool (interior photos)

`smoke.html` puts banked-down smoke into a clean room photo. Double-click it, no internet needed, and photos never leave the computer.

1. Drop in one or more clean room photos.
2. Drag the blue box onto the back wall (ceiling line to floor line) and press **Done**.
3. Optional: **Place the fire** for an orange glow, and drag on the photo to move the smoke.
4. **Save the set** gives a zip with `room-0-clean.jpg`, `room-1-light.jpg`, `room-2-banked.jpg` and `room-3-floor.jpg`.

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
