# Floor

Top-view room planner. Load a room **project** (a JSON file: walls, doors, windows, fixed elements and a furniture catalogue), drag the furniture to scale, see clashes and clearances live, and keep named **layouts** per room. One `index.html`, no framework, no build step.

Live: **https://jpasserin.github.io/floor/** (comes with a sample bedroom; open your own project file with **Open…**).

## Projects

One JSON file per room, format in [`projects/README.md`](projects/README.md).

- `projects/index.json` lists the projects that ship with the app (the sample room).
- `projects/local/index.json` + files, if present, add your own rooms. That folder is in `.gitignore`, so your rooms stay on your machine (and in the claude.ai copy) and never reach the public repo. A local entry with `"default": true` opens first.

In the app: the **Project** menu switches rooms, **Open…** loads any project file, **Edit** shows the project JSON — change it and press *Use this project* (a built-in project is kept as your own copy; *Back to the built-in version* drops the copy). Unsaved furniture moves are kept per project in the browser.

`node check.js` validates every project file (shipped and local).

## Layouts

The Layouts panel: the open layout is highlighted (and flagged when it has unsaved changes), one Save / Save as new / Rename / Delete set acts on it, and switching away from unsaved changes asks first. Where layouts live:

- **claude.ai artifact**: the artifact's database (`layouts` collection, one doc per layout, field `project`), so Claude can read them.
- **GitHub Pages / local file**: this browser's storage; *Download layout* saves a JSON file.

Layout files keep the field names the 3D scripts read (`type`, `model`, `open_depth`, `folded`, `h`…), and files saved by the older one-room planners open unchanged.

## Run locally

Any static server from this folder, e.g. `python -m http.server 8768`, then http://localhost:8768/?project=sample. Opening `index.html` straight from disk works too, but the listed projects need a server (use **Open…** otherwise).

## Publishing

- GitHub Pages serves `main` as is: push and it's live.
- The claude.ai copy is published by Claude from this folder (`index.html` with `projects/` and `projects/local/` as files).
