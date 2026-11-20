# Floor project format (`floor-project/1`)

One JSON file per room. Units are cm. Pick an origin (usually the inner corner top-left on the plan): **x runs right, y runs down**. Rotations are **degrees clockwise**; at `rot: 0` an item's back faces up (north), its front faces down. Angles for doors and windows are measured the same way: 0 = right (east), 90 = down (south), 180 = left, 270 = up.

```jsonc
{
  "format": "floor-project/1",
  "id": "my-room",                 // lowercase letters, digits, dashes; layouts are saved under it
  "name": "My room",
  "subtitle": "Shown under the title",
  "compass": true,                 // false = clearances say up/down/left/right instead of north/south/west/east
  "select": "bed",                 // item selected when the project opens
  "axisNote": "...",               // optional help text under the selected item
  "origin": "...",                 // copied into exported layouts
  "currency": "€", "locale": "fr-FR",

  "room": {
    "outline": [[0,0],[420,0],[420,320],[0,320]],   // inner faces, in order around the room
    "wall": 15,                    // thickness drawn outside, or one value per edge: [top, right, bottom, left, ...]
    "grid": 50,                    // floor grid spacing, 0 = none
    "margin": 40,                  // space around the walls in the drawing
    "labels": [{"at": [210, -26], "text": "hallway", "rotate": 0, "anchor": "middle"}],
    "dims":   [{"a": [0, 352], "b": [420, 352], "text": "420"}]   // red dimension lines
  },

  "openings": [
    // door: hinge point, leaf length, angle of the leaf when closed (along the wall) and when open (into the room)
    {"type": "door", "label": "door", "hinge": [400, 0], "leaf": 83, "closed": 180, "open": 90},
    // a door that opens outward: just the gap in the wall
    {"type": "door", "label": "door", "swing": "out", "from": [120, 320], "to": [200, 320]},
    // window: the opening in the wall, plus any leaves that swing into the room
    {"type": "window", "label": "window", "from": [0, 90], "to": [0, 230],
     "leaves": [{"hinge": [0, 90], "leaf": 70, "closed": 90, "open": 0}]},
    {"type": "opening", "from": [..], "to": [..]}                 // a plain gap
  ],

  "fixed": [                       // things that are part of the room
    {"name": "closet", "style": "cabinet", "rect": [300, 240, 420, 320], "label": "closet"},
    {"name": "column", "style": "wall", "collide": "all", "poly": [[..],[..],[..]]},
    {"name": "radiator", "style": "radiator", "rect": [0, 120, 8, 200], "hitText": "on the radiator"}
    // style: wall | cabinet (crossed box) | radiator | fixture | zone (shaded area, e.g. a shower)
    // collide: floor (default: floor furniture can't overlap it) | all (wall items too) | none
    // label, labelAt [x, y], labelRotate, showLabel: false
  ],

  "items": {                       // the furniture catalogue; the key is the item id used in layouts
    "bed": {
      "name": "Bed", "short": "Bed",           // short = label on the plan
      "w": 140, "d": 190, "h": 45,             // width (along the back), depth, height
      "size": "140 × 190",                     // text in the Furniture list (else w × d)
      "color": "#d9732a",
      "shape": "rect",                         // rect | circle (w = diameter)
      "kind": "floor",                         // floor | wall (hung: only checked against walls) | soft (rugs, chairs on casters: never clash)
      "back": true,                            // draw a solid strip along the back
      "detail": "bed",                         // bed | sofa | desk | shelf | cabinet | chair | frame | dot | inset | slots:N
      "sizable": true,                         // width / depth / height can be edited per layout
      "frontHeight": true,                     // label shows width × height (frames, mirrors)
      "low": true,                             // low furniture: no warning under a window leaf
      "tucksUnder": ["desk"],                  // may overlap these (a chair under a desk)
      "zone": {"depth": 120, "label": "run-off", "pad": 10},                 // space needed in front
      "zone": {"from": "back", "depth": 215, "inset": 6, "label": "bed open"}, // or measured from the back (a sofa bed)
      "variants": [                            // models to choose from; each can override w, d, h, zone (null = none), price
        {"id": "140", "name": "140 × 190", "w": 140, "d": 190, "price": 320, "note": "...", "flags": {"folded": false}}
      ],
      "price": 320,
      "start": {"cx": 210, "cy": 100, "rot": 0, "on": true, "variant": "140"},   // where it sits in a fresh room
      "type": "bed",                           // copied into exported layouts (for 3D scripts)
      "variantKey": "sofa", "variantField": "model", "zoneField": "open_depth"   // extra export fields, see below
    }
  }
}
```

## Exported layouts

`Copy layout as JSON` / `Download layout` (and the shared database in the claude.ai version) give:

```jsonc
{"project": "my-room", "name": "Option A", "units": "cm", "origin": "...",
 "items": {"bed": {"type": "bed", "on": true, "cx": 210, "cy": 100, "rot": 0, "w": 160, "d": 200,
                   "variant": "160", "price": 410, "zone_depth": 215}}}
```

`flags` of the chosen variant are merged into the item (e.g. `"folded": true`). `variantField` / `zoneField` repeat the variant id and zone depth under the names an older script expects, and `variantKey` adds the variant id at the top level. When a layout is opened, the same fields are read back, so files saved by the older one-room planners load as they are.
