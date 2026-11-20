// check.js - validates every project file in projects/ (the same rules the app applies when it loads one).
//   node check.js            -> exits 1 and names each problem
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "projects");
// projects/index.json (shipped) plus projects/local/index.json (your own rooms, not committed) when present
const entries = [];
for (const sub of ["", "local"]){
  const f = path.join(dir, sub, "index.json");
  if (fs.existsSync(f)) for (const e of JSON.parse(fs.readFileSync(f, "utf8")).projects) entries.push({...e, dir: path.join(dir, sub)});
}
const problems = [];
const num = v => typeof v === "number" && isFinite(v);
const pt = p => Array.isArray(p) && p.length === 2 && num(p[0]) && num(p[1]);

for (const entry of entries){
  const file = path.join(entry.dir, entry.file || entry.id + ".json"), at = path.basename(file);
  let pr;
  try { pr = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e){ problems.push(`${at}: ${e.message}`); continue; }
  const bad = s => problems.push(`${at}: ${s}`);
  if (pr.id !== entry.id) bad(`id "${pr.id}" does not match index.json "${entry.id}"`);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(pr.id || "")) bad("id must be lowercase letters, digits and dashes");
  const room = pr.room || {};
  if (!Array.isArray(room.outline) || room.outline.length < 3 || !room.outline.every(pt)) bad("room.outline needs 3+ [x, y] points");
  if (Array.isArray(room.wall) && room.outline && room.wall.length !== room.outline.length) bad("room.wall list must have one thickness per outline edge");
  for (const op of pr.openings || []){
    if (!["door", "window", "opening"].includes(op.type)) bad(`opening type "${op.type}"`);
    if (op.type === "window" && !(pt(op.from) && pt(op.to))) bad("a window needs from/to points");
    if (op.type === "door" && op.swing !== "out" && !(pt(op.hinge) && num(op.leaf) && num(op.closed) && num(op.open))) bad("a door needs hinge, leaf, closed, open");
    for (const lf of op.leaves || []) if (!(pt(lf.hinge) && num(lf.leaf) && num(lf.closed) && num(lf.open))) bad("a window leaf needs hinge, leaf, closed, open");
  }
  for (const f of pr.fixed || []){
    if (!(Array.isArray(f.rect) && f.rect.length === 4 && f.rect.every(num)) && !(Array.isArray(f.poly) && f.poly.every(pt))) bad(`fixed "${f.name}" needs rect [x0,y0,x1,y1] or poly`);
    if (f.style && !["wall", "cabinet", "radiator", "fixture", "zone"].includes(f.style)) bad(`fixed "${f.name}" style "${f.style}"`);
  }
  const items = pr.items || {};
  if (!Object.keys(items).length) bad("items is empty");
  for (const [id, c] of Object.entries(items)){
    if (!c.name) bad(`item ${id} has no name`);
    if (c.variants){ if (!Array.isArray(c.variants) || !c.variants.length) bad(`item ${id}: variants must be a non-empty list`); for (const v of c.variants || []) if (!v.id || !v.name) bad(`item ${id}: each variant needs id and name`); }
    else if (!(num(c.w) && num(c.d) && c.w > 0 && c.d > 0)) bad(`item ${id} needs w and d`);
    if (c.kind && !["floor", "wall", "soft"].includes(c.kind)) bad(`item ${id} kind "${c.kind}"`);
    if (c.shape && !["rect", "circle"].includes(c.shape)) bad(`item ${id} shape "${c.shape}"`);
    for (const t of c.tucksUnder || []) if (!items[t]) bad(`item ${id} tucksUnder unknown item "${t}"`);
    if (c.start && c.variants && c.start.variant && !c.variants.some(v => v.id === c.start.variant)) bad(`item ${id} start.variant "${c.start.variant}" is not a variant`);
  }
}
if (problems.length){ console.error("check: " + problems.length + " problem(s)\n  " + problems.join("\n  ")); process.exit(1); }
console.log(`check: ${entries.length} projects OK`);
