# Photo edit sheet: <incident number>, <address>

Fill this in while the scenario is a draft. The edits can then be done in one
batch (any image editor or AI tool), and the finished photos dropped into this
folder with the file names below. Missing photos are fine: the page shows the
written cue instead. 16:9, no text or labels.

| File | Raw source | Shot | Edit for | Done |
|---|---|---|---|---|
| `turn.jpg` | Street View / own photo | Coming down the street toward the address | | ☐ |
| `apron.jpg` | | From the street at the foot of the driveway | | ☐ |
| `arrival.jpg` | | Close in, front of the building | | ☐ |
| `aerial.jpg` | Satellite | Overhead view of the lot | Unedited is usually fine | ☐ |

## Edit prompts

**turn.jpg**

> Edit this street-view photo for a fire service training scenario. Keep the camera angle, framing, buildings, driveway and trees exactly as they are. [Time of day, weather.] [What fire/smoke conditions to add, or "nothing showing".] No text, no labels. 16:9 landscape.

**apron.jpg**

> (same base prompt) ...

**arrival.jpg**

> (same base prompt) ...

When every box is ticked and the photos are in, delete `draft: true` from this
scenario's line in `department.js` to promote it.
