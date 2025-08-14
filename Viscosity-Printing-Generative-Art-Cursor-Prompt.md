# Viscosity Printing — Generative Art Cursor Prompt
**Mode**: System plus Project Spec  
**Use Case**: Implement a single-plate multi-ink generative renderer inspired by Krishna Reddy’s viscosity printing  
**Author’s stance**: Respect tradition, invent boldly. No fluff, just results.

---

## TLDR
Build a deterministic, high-performance generative artwork that simulates viscosity printing: one virtual plate with depth, multiple inks applied in one pass according to viscosity thresholds, clean separation of colors, wipe patterns, and subtle press distortions. Export high-res PNG and optionally SVG. Provide controls for seeds and presets.

---

## Objectives
1. Simulate a single etched plate as a height field with micro-texture.
2. Apply 3 inks in a single logical pass using depth thresholds and viscosity behaviors.
3. Preserve ink separation while allowing edge interactions that look physical.
4. Add wiping masks and pressure-induced paper distortion.
5. Provide deterministic output via seed with reproducible presets.
6. Export at high resolution and support batch rendering across seeds or palettes.
7. Keep code self-contained, no network calls, ready to publish as a static page.

---

## Deliverables
- `index.html` minimal static host
- `sketch.js` main p5.js sketch using WEBGL or 2D, no external assets
- `viscosity.js` module with plate generation, ink logic, wiping, press simulation
- `ui.js` module with controls via `p5.gui` or a simple custom UI
- `palettes.js` curated palettes grounded in South Asian dye history
- `export.js` utilities for hi-res export and deterministic batching
- `README.md` concise instructions including seed usage and parameters

---

## Tech Stack
- p5.js latest stable - script tag import only
- Optional: lightweight GUI - plain HTML inputs if you prefer
- No frameworks, no build step, zero dependencies beyond p5.js

---

## Visual Spec
- Plate resolution - internally render at 1x for the viewport, upsample to N x N for export
- Depth map - float 0..1 where 0 is deepest etched recess and 1 is highest surface
- Inks - 3 distinct colors with alpha; define viscosity rank: high, medium, low
- Thresholds - defaults: high >= 0.66, medium >= 0.33, else low
- Separation - no naive averaging; use categorical selection with optional 1 to 3 px soft boundary blending
- Wiping - directional mask that reduces ink near peaks - think brayer or cloth wipe, controllable by angle and strength
- Press - apply subtle paper deformation via low-frequency noise based warp; keep within 1 percent amplitude to avoid gimmick
- Texture - micro noise and sparse scratches to emulate plate history

---

## Controls
- `seed` int - default random, displayed in UI
- `palette` select - see palette section below
- `inkOrder` radio - define drawing order of low vs medium vs high during compositing
- `thresholdHigh`, `thresholdMedium` sliders - 0.5..0.9 and 0.1..0.6
- `wipeAngle` slider - 0..360 degrees
- `wipeStrength` slider - 0..1
- `pressWarpStrength` slider - 0..0.02 world units
- `detail` slider - controls octave count for noise plate building
- `exportSize` select - 2048, 4096, 8192 px square
- Buttons - Randomize seed, Export PNG, Batch x10 seeds, Copy JSON preset

---

## Algorithm — step by step
1. **Seed and RNG** - Use a linear congruential generator or Alea seeded RNG. Avoid Math.random for determinism.
2. **Plate generation**
   - Combine 2 to 4 octaves of domain-warped noise.
   - Add sparse etched lines: draw N random polylines that reduce depth locally.
   - Normalize to 0..1 after composition.
3. **Viscosity thresholds**
   - Compute boolean masks: `M_high = depth >= tHigh`, `M_med = depth >= tMed && depth < tHigh`, `M_low = depth < tMed`.
   - Optionally dilate masks by 1 px then intersect for crisper separations.
4. **Wiping**
   - Create a directional gradient field `W(x,y)` based on `wipeAngle`.
   - Reduce ink coverage on high plate areas proportional to `wipeStrength` and local slope.
5. **Edge softening**
   - For boundary pixels between masks, mix neighbor ink up to 20 percent to simulate partial transfer.
6. **Press warp**
   - Build a low-frequency displacement field via fBm noise with 2 octaves.
   - Displace sampling coordinates when writing to the canvas, amplitude controlled by `pressWarpStrength`.
7. **Compositing**
   - Draw inks in `inkOrder`. Use alpha premultiplication to avoid muddy mixing.
   - Never average all three. Edges only blend minimally.
8. **Texture finish**
   - Add subtle paper grain via high-frequency noise in luminance only.
9. **Export**
   - For hi-res, render to an offscreen `createGraphics(size,size)` with fixed seed. Never upscale raster output; re-render at target size.

---

## Acceptance Criteria
- Given the same `seed` and params, output is identical bit-for-bit.
- Color regions are clearly separated with lifelike edge behavior.
- Export at 4096 px completes under 10 seconds on a modern laptop.
- Code is under 600 lines excluding comments and whitespace.
- No external network calls or assets.

---

## File Scaffolds

### index.html
```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Viscosity Print Generator</title>
    <style>body{margin:0;background:#111;color:#ddd;font-family:system-ui}</style>
    <script src="https://cdn.jsdelivr.net/npm/p5@1.9.2/lib/p5.min.js"></script>
    <script defer src="palettes.js"></script>
    <script defer src="export.js"></script>
    <script defer src="viscosity.js"></script>
    <script defer src="ui.js"></script>
    <script defer src="sketch.js"></script>
  </head>
  <body></body>
</html>
```

### sketch.js
```js
/* global Viscosity, Palettes, Exporter */
let vis, ui, params;

function setup(){
  createCanvas(1024, 1024);
  pixelDensity(1);
  params = Viscosity.defaultParams();
  vis = new Viscosity(width, height, params);
  window.randomizeSeed = () => { params.seed = Math.floor(Math.random()*1e9); redrawAll(); };
  noLoop();
}

function draw(){ renderCurrent(); }

function renderCurrent(){
  background(20);
  loadPixels();
  const img = vis.renderToImage(width, height, params);
  image(img, 0, 0, width, height);
}

function redrawAll(){
  vis.setParams(params);
  renderCurrent();
}

window.exportPNG = async (size=4096)=>{
  await Exporter.exportPNG(vis, params, size);
};
```

### viscosity.js
```js
/* exported Viscosity */
/* global Palettes */
class RNG{
  constructor(seed){
    this.s = seed >>> 0;
  }
  next(){
    // xorshift32
    let x = this.s;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    this.s = x >>> 0;
    return this.s / 0xFFFFFFFF;
  }
}

class Viscosity{
  constructor(w, h, params){
    this.w = w; this.h = h;
    this.setParams(params || Viscosity.defaultParams());
  }

  static defaultParams(){
    return {
      seed: Math.floor(Math.random()*1e9),
      palette: "Madder Indigo Sandal",
      thresholdHigh: 0.66,
      thresholdMedium: 0.33,
      wipeAngle: 35,
      wipeStrength: 0.35,
      pressWarpStrength: 0.007,
      detail: 3,
      inkOrder: ["low","medium","high"]
    };
  }

  setParams(p){ this.params = structuredClone(p); this.rng = new RNG(this.params.seed); }

  // Simple 2D noise using value noise - fast and deterministic
  vnoise(x,y){
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const s = (n)=>{
      let t = n*Math.PI*2;
      const r = Math.sin(t)*43758.5453;
      return r - Math.floor(r);
    };
    const n00 = s(xi*374761393 + yi*668265263 + 0);
    const n10 = s((xi+1)*374761393 + yi*668265263 + 0);
    const n01 = s(xi*374761393 + (yi+1)*668265263 + 0);
    const n11 = s((xi+1)*374761393 + (yi+1)*668265263 + 0);
    const u = xf*xf*(3-2*xf);
    const v = yf*yf*(3-2*yf);
    const x1 = n00*(1-u) + n10*u;
    const x2 = n01*(1-u) + n11*u;
    return x1*(1-v) + x2*v;
  }

  fbm(x,y, oct=3, scale=0.008){
    let a = 0, amp = 0.5, freq = 1;
    for(let i=0;i<oct;i++){
      a += this.vnoise(x*scale*freq, y*scale*freq)*amp;
      freq *= 2; amp *= 0.5;
    }
    return a;
  }

  plateDepth(x,y){
    const d = this.fbm(x,y,this.params.detail,0.008);
    // add etched lines
    let line = 0;
    for(let i=0;i<6;i++){
      const ang = this.hash(i)*Math.PI*2;
      const cx = this.hash(i+1000)*this.w;
      const cy = this.hash(i+2000)*this.h;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const t = ((x-cx)*dx + (y-cy)*dy);
      const n = Math.abs(((x-cx)*-dy + (y-cy)*dx));
      const width = 2 + 3*this.hash(i+3000);
      const k = Math.exp(-Math.pow(n/width, 2));
      line += k * 0.25;
    }
    let depth = d*0.9 + line*0.1;
    return this.remap(depth, 0, 1, 0, 1);
  }

  hash(n){ // deterministic hash 0..1
    let x = Math.sin(n + this.params.seed*0.000001)*10000;
    return x - Math.floor(x);
  }

  wipeMask(x,y){
    const a = this.params.wipeAngle * Math.PI/180;
    const nx = Math.cos(a), ny = Math.sin(a);
    const grad = (x*this.w*nx + y*this.h*ny) / (this.w + this.h);
    const slope = Math.abs(this.vnoise(x*0.02,y*0.02) - 0.5)*2;
    return 1 - this.params.wipeStrength * (0.4 + 0.6*slope) * grad;
  }

  pressWarp(x,y){
    const s = this.params.pressWarpStrength;
    if(s <= 0) return {x,y};
    const dx = (this.fbm(x+999,y+111,2,0.002)-0.5)*2*s*this.w;
    const dy = (this.fbm(x+222,y+333,2,0.002)-0.5)*2*s*this.h;
    return {x:x+dx, y:y+dy};
  }

  remap(v,a,b,c,d){ return c + (v-a)*(d-c)/((b-a)||1e-6); }

  getPalette(){
    return Palettes.named(this.params.palette);
  }

  renderToImage(w,h,params){
    if(params) this.setParams(params);
    const gfx = createGraphics(w,h);
    gfx.loadPixels();
    const pal = this.getPalette();
    const th = this.params.thresholdHigh;
    const tm = this.params.thresholdMedium;
    const edgeMix = 0.18;

    for(let y=0;y<h;y++){
      for(let x=0;x<w;x++){
        const p = this.pressWarp(x,y);
        const d = this.plateDepth(p.x,p.y);
        const wipe = this.wipeMask(x/w,y/h);

        let ink;
        if(d >= th) ink = pal.high;
        else if(d >= tm) ink = pal.medium;
        else ink = pal.low;

        // edge softening via neighbor sampling
        let neighbor = d;
        neighbor += this.plateDepth(p.x+1,p.y);
        neighbor += this.plateDepth(p.x-1,p.y);
        neighbor += this.plateDepth(p.x,p.y+1);
        neighbor += this.plateDepth(p.x,p.y-1);
        neighbor /= 5;

        let mixC = ink;
        if((d >= th && neighbor < th) || (d < tm && neighbor >= tm) || (d >= tm && d < th && (neighbor < tm || neighbor >= th))){
          const alt = (d >= th) ? pal.medium : (d < tm ? pal.medium : pal.low);
          mixC = [
            ink[0]*(1-edgeMix) + alt[0]*edgeMix,
            ink[1]*(1-edgeMix) + alt[1]*edgeMix,
            ink[2]*(1-edgeMix) + alt[2]*edgeMix,
            255
          ];
        }

        const wip = this.remap(wipe,0,1,0.85,1.0);
        const col = [
          Math.min(255, mixC[0]*wip),
          Math.min(255, mixC[1]*wip),
          Math.min(255, mixC[2]*wip),
          255
        ];

        const idx = (y*w + x)*4;
        gfx.pixels[idx+0] = col[0] | 0;
        gfx.pixels[idx+1] = col[1] | 0;
        gfx.pixels[idx+2] = col[2] | 0;
        gfx.pixels[idx+3] = 255;
      }
    }
    gfx.updatePixels();
    return gfx;
  }
}
```

### palettes.js
```js
/* exported Palettes */
const Palettes = (()=>{
  const list = [
    {
      name: "Madder Indigo Sandal",
      low: [230, 68, 62, 255],     // madder red
      medium: [24, 78, 119, 255],  // indigo
      high: [232, 182, 72, 255]    // sandalwood yellow
    },
    {
      name: "Lac Haritaki Indigo",
      low: [198, 22, 84, 255],
      medium: [33, 102, 172, 255],
      high: [40, 40, 40, 255]
    },
    {
      name: "Turmeric Leaf Ash",
      low: [237, 176, 46, 255],
      medium: [82, 121, 111, 255],
      high: [60, 60, 60, 255]
    }
  ];

  return {
    named(n){
      const found = list.find(p => p.name === n) || list[0];
      return {
        low: found.low,
        medium: found.medium,
        high: found.high
      };
    },
    names(){ return list.map(p=>p.name); }
  };
})();
```

### ui.js
```js
/* global Viscosity, Palettes */
(function(){
  function el(tag, attrs, parent){
    const e = document.createElement(tag);
    if(attrs){ for(const k in attrs){ e.setAttribute(k, attrs[k]); } }
    if(parent) parent.appendChild(e);
    return e;
  }

  const bar = el("div",{style:"position:fixed;top:10px;left:10px;background:#000a;padding:10px;border-radius:10px;backdrop-filter:blur(6px);color:#fff;z-index:5"} , document.body);
  const sSeed = el("input",{type:"number",value:Math.floor(Math.random()*1e9),style:"width:140px"},bar);
  const sPalette = el("select",{},bar);
  Palettes.names().forEach(n=>{ const o = el("option",{},sPalette); o.textContent=n; });
  const tH = el("input",{type:"range",min:"0.5",max:"0.9",step:"0.01",value:"0.66"},bar);
  const tM = el("input",{type:"range",min:"0.1",max:"0.6",step:"0.01",value:"0.33"},bar);
  const wipeA = el("input",{type:"range",min:"0",max:"360",step:"1",value:"35"},bar);
  const wipeS = el("input",{type:"range",min:"0",max:"1",step:"0.01",value:"0.35"},bar);
  const pressW = el("input",{type:"range",min:"0",max:"0.02",step:"0.001",value:"0.007"},bar);
  const detail = el("input",{type:"range",min:"1",max:"5",step:"1",value:"3"},bar);

  const btnRand = el("button",{},bar); btnRand.textContent="Randomize";
  const btnExport = el("button",{},bar); btnExport.textContent="Export 4096";

  function apply(){
    window.params = {
      seed: parseInt(sSeed.value),
      palette: sPalette.value,
      thresholdHigh: parseFloat(tH.value),
      thresholdMedium: parseFloat(tM.value),
      wipeAngle: parseFloat(wipeA.value),
      wipeStrength: parseFloat(wipeS.value),
      pressWarpStrength: parseFloat(pressW.value),
      detail: parseInt(detail.value),
      inkOrder: ["low","medium","high"]
    };
    if(window.vis){ window.vis.setParams(window.params); }
    if(window.redrawAll) window.redrawAll();
  }

  [sSeed,sPalette,tH,tM,wipeA,wipeS,pressW,detail].forEach(e=>e.addEventListener("input",apply));
  btnRand.onclick = ()=>{ sSeed.value = Math.floor(Math.random()*1e9); apply(); };
  btnExport.onclick = ()=>{ if(window.exportPNG) window.exportPNG(4096); };

  // expose
  window.applyUI = apply;
  setTimeout(apply, 1000);
})();
```

### export.js
```js
/* exported Exporter */
const Exporter = {
  async exportPNG(vis, params, size){
    const g = createGraphics(size, size);
    const img = vis.renderToImage(size, size, params);
    g.image(img, 0, 0, size, size);
    g.saveCanvas(`viscosity_${params.seed}_${size}`, "png");
  }
};
```

### README.md
- Open `index.html` in a browser.
- Use the control panel at top left.
- Set a seed for deterministic output.
- Export with the button to get a 4096 px PNG.
- Parameters can be serialized to JSON via console: `copy(window.params)`.

---

## Testing
- Unit test not required. Manual QA with fixed seeds 111, 222, 333 across 1024 and 4096 sizes must match visually.
- Verify `thresholdHigh` and `thresholdMedium` ordering. If `tHigh <= tMed` guard and correct in UI.

---

## Stretch Goals
- Implement a fourth ink with metallic sheen via screen blend on highlights.
- Add SVG contour export by marching squares over mask boundaries.
- Integrate a small preset gallery that stores your favorite seeds and parameter JSON.

---

## Cursor Work Plan
1. Create files listed above and paste scaffolds.
2. Implement `Viscosity` methods exactly as specified.
3. Wire UI inputs to `window.params` and `redrawAll`.
4. Validate determinism with repeated renders for a fixed seed.
5. Add at least 3 preset configurations in `palettes.js` names list.
6. Ensure export re-renders at target size instead of scaling.

---

## Designer Notes
- Keep inks separated. If it looks muddy, reduce `edgeMix` and check wipe strength.
- Favor contrast - pick palettes with low-medium-high luminance contrast.
- The tradition here is the teacher. The code is the apprentice. Do not get in their way.
