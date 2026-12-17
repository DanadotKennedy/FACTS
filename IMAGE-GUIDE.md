# FACTS image guide (for photo editing, e.g. Gemini)

Photos never need code changes. Name them right, put them in the right folder, and the page finds them.

## Where they go

```
departments/<department>/<incident number>/
    turn.jpg      Stage 1: The Turn (approach, first view from the road)
    apron.jpg     Stage 2: Driveway Apron (initial size-up)
    arrival.jpg   Stage 3: Close-Up Arrival (committed)
    aerial.jpg    Aerial / overhead map
```

Example: `departments/fairview/26-024116/apron.jpg`

- `.jpg`, `.jpeg`, `.png` and `.webp` all work. The page tries them in that order.
- The folder name is the incident number exactly as written in that department's `department.js`.
- Each scenario folder has a `PHOTOS.md` edit sheet (copied from the template): raw source, what to edit, the prompt, and a Done box. Fill it in while the scenario is a draft, then do the edits in one batch.
- A missing photo is fine: the page shows the written description instead, so a drill can run on words alone.

## Photo specs

- **Landscape, 16:9** (for example 1920×1080). The page fits the photo to the screen without cropping.
- **Under ~1 MB each** if possible (JPEG quality 80–85). Keeps GitHub and loading fast.
- **No text or labels baked in.** The page adds the stage title and timer on top (top-left corner), so keep the top-left of the image free of key detail.
- **Same camera position as a crew would see it**: driver/officer height, from the road or the apron.

## What each stage should show

| Stage | Purpose | Edit focus |
|---|---|---|
| Turn | First glimpse while approaching | Smoke visible or hinted through trees. Little detail. |
| Apron | Size-up and spotting decision | Whole building, smoke conditions, driveway, obstacles (cars, trees, wires). |
| Arrival | Committed, close in | Fire location visible, entry points, what changed since the apron. |
| Aerial | Overhead plan | Unedited satellite or map view is fine. Lot, driveway, access sides. |

Keep fire conditions consistent with the `cue` text for each stage in that scenario's `scenario.js` (or update the cue to match the photo).

## Testing a photo before saving it

On any photo stage, drag a photo onto the screen (or press "Pick a photo to test"). It shows for that session only. Save it into the folder to keep it.

## Prompt you can give the image editor

> Edit this street-view photo of a single-family home for a fire service training scenario. Keep the camera angle, framing, house, trees and driveway exactly as they are. Add [light gray smoke drifting from the open garage on the left side / moderate gray smoke banking from the garage door / visible orange fire deep inside the garage]. Realistic lighting for [evening]. No text, no labels, no people unless asked. Output 16:9 landscape.
