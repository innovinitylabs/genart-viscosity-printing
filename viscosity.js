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
      textureIntensity: 0.5,
      noiseStyle: "mixed",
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
    // Add seed to make noise deterministic
    const seed = this.params.seed || 0;
    const n00 = s(xi*374761393 + yi*668265263 + seed);
    const n10 = s((xi+1)*374761393 + yi*668265263 + seed);
    const n01 = s(xi*374761393 + (yi+1)*668265263 + seed);
    const n11 = s((xi+1)*374761393 + (yi+1)*668265263 + seed);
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
    
    // Add plate wear and scratches
    let wear = 0;
    for(let i=0;i<8;i++){
      const ang = this.hash(i+5000)*Math.PI*2;
      const cx = this.hash(i+6000)*this.w;
      const cy = this.hash(i+7000)*this.h;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const t = ((x-cx)*dx + (y-cy)*dy);
      const n = Math.abs(((x-cx)*-dy + (y-cy)*dx));
      const width = 0.5 + 2*this.hash(i+8000);
      const k = Math.exp(-Math.pow(n/width, 2));
      wear += k * 0.15;
    }
    
    let depth = d*0.8 + line*0.1 + wear*0.1;
    return this.remap(depth, 0, 1, 0, 1);
  }

  hash(n){ // deterministic hash 0..1
    let x = Math.sin(n + this.params.seed)*10000;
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

        // Enhanced edge softening with ink bleeding
        let mixC = ink;
        let edgeEffect = 0;
        
        if(x % 2 === 0 && y % 2 === 0) { // Only check every other pixel for performance
          const neighbor = this.plateDepth(p.x+1,p.y);
          const neighbor2 = this.plateDepth(p.x,p.y+1);
          
          // Check for ink boundaries
          if((d >= th && neighbor < th) || (d < tm && neighbor >= tm) || (d >= tm && d < th && (neighbor < tm || neighbor >= th))){
            const alt = (d >= th) ? pal.medium : (d < tm ? pal.medium : pal.low);
            edgeEffect = edgeMix;
            mixC = [
              ink[0]*(1-edgeEffect) + alt[0]*edgeEffect,
              ink[1]*(1-edgeEffect) + alt[1]*edgeEffect,
              ink[2]*(1-edgeEffect) + alt[2]*edgeEffect,
              255
            ];
          }
          
          // Add ink bleeding effect
          const bleedNoise = this.vnoise(x*0.03, y*0.03) * 0.3;
          edgeEffect += bleedNoise * 0.1;
        }

        const wip = this.remap(wipe,0,1,0.85,1.0);
        
        // Add high-frequency noise for authentic texture
        const textureIntensity = this.params.textureIntensity || 0.5;
        const noiseStyle = this.params.noiseStyle || "mixed";
        
        let totalNoise = 0;
        
        if(noiseStyle === "print" || noiseStyle === "mixed") {
          // Print grain noise (high frequency)
          totalNoise += (this.vnoise(x*3.0, y*3.0) - 0.5) * 0.4;
          // Fine detail noise (very high frequency)
          totalNoise += (this.vnoise(x*6.0, y*6.0) - 0.5) * 0.2;
        }
        
        if(noiseStyle === "paper" || noiseStyle === "mixed") {
          // Paper grain noise (medium frequency)
          totalNoise += (this.vnoise(x*1.5, y*1.5) - 0.5) * 0.3;
          // Paper fiber noise (low frequency)
          totalNoise += (this.vnoise(x*0.8, y*0.8) - 0.5) * 0.2;
        }
        
        if(noiseStyle === "ink" || noiseStyle === "mixed") {
          // Ink particle noise (medium frequency)
          totalNoise += (this.vnoise(x*2.5, y*2.5) - 0.5) * 0.25;
          // Ink flow noise (low frequency)
          totalNoise += (this.vnoise(x*1.0, y*1.0) - 0.5) * 0.15;
        }
        
        // Apply texture intensity
        totalNoise *= textureIntensity;
        
        // Add dithering effect for authentic print look
        const ditherNoise = (this.vnoise(x*10.0, y*10.0) - 0.5) * 0.08 * textureIntensity;
        
        // Add halftone dot effect
        const halftoneX = Math.sin(x * 0.15) * Math.cos(y * 0.15);
        const halftoneY = Math.cos(x * 0.15) * Math.sin(y * 0.15);
        const halftoneNoise = (this.vnoise(halftoneX, halftoneY) - 0.5) * 0.05 * textureIntensity;
        
        const texture = 1.0 + totalNoise + ditherNoise + halftoneNoise;
        
        const col = [
          Math.min(255, Math.max(0, mixC[0]*wip*texture)),
          Math.min(255, Math.max(0, mixC[1]*wip*texture)),
          Math.min(255, Math.max(0, mixC[2]*wip*texture)),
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
