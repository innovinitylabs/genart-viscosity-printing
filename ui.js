/* global Viscosity, Palettes */
(function(){
  function el(tag, attrs, parent){
    const e = document.createElement(tag);
    if(attrs){ for(const k in attrs){ e.setAttribute(k, attrs[k]); } }
    if(parent) parent.appendChild(e);
    return e;
  }

  const bar = el("div",{style:"position:fixed;top:10px;left:10px;background:#222;padding:15px;border-radius:10px;border:1px solid #444;color:#fff;z-index:5;font-size:12px;line-height:1.4;max-width:180px;max-height:80vh;overflow-y:auto;box-shadow:0 4px 12px rgba(0,0,0,0.5)"} , document.body);
  
  // Add title
  el("div",{textContent:"🎨 Viscosity Print Generator",style:"font-size:14px;font-weight:bold;margin-bottom:15px;text-align:center;color:#FFD700;text-shadow:0 1px 2px rgba(0,0,0,0.5)"},bar);
  
  // Add labels and organize controls
  el("div",{textContent:"🎲 Seed:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Determines the pattern - same seed = same result)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const sSeed = el("input",{type:"number",value:Math.floor(Math.random()*1e9),style:"width:160px;margin-bottom:10px"},bar);
  
  el("div",{textContent:"🎨 Color Palette:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Traditional South Asian dye combinations)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const sPalette = el("select",{style:"width:160px;margin-bottom:10px"},bar);
  Palettes.names().forEach(n=>{ const o = el("option",{},sPalette); o.textContent=n; });
  
  el("div",{textContent:"🔺 High Ink Threshold:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Controls depth for high-viscosity ink)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const tH = el("input",{type:"range",min:"0.5",max:"0.9",step:"0.01",value:"0.66",style:"width:160px"},bar);
  const tHValue = el("div",{textContent:"0.66",style:"font-size:10px;color:#fff;text-align:center;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  
  el("div",{textContent:"🔸 Medium Ink Threshold:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Controls depth for medium-viscosity ink)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const tM = el("input",{type:"range",min:"0.1",max:"0.6",step:"0.01",value:"0.33",style:"width:160px"},bar);
  const tMValue = el("div",{textContent:"0.33",style:"font-size:10px;color:#fff;text-align:center;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  
  el("div",{textContent:"🧹 Wipe Direction:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Angle of wiping effect in degrees)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const wipeA = el("input",{type:"range",min:"0",max:"360",step:"1",value:"35",style:"width:160px"},bar);
  const wipeAValue = el("div",{textContent:"35°",style:"font-size:10px;color:#fff;text-align:center;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  
  el("div",{textContent:"💪 Wipe Intensity:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Strength of the wiping effect)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const wipeS = el("input",{type:"range",min:"0",max:"1",step:"0.01",value:"0.35",style:"width:160px"},bar);
  const wipeSValue = el("div",{textContent:"0.35",style:"font-size:10px;color:#fff;text-align:center;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  
  el("div",{textContent:"📄 Paper Distortion:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Amount of paper warping during press)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const pressW = el("input",{type:"range",min:"0",max:"0.02",step:"0.001",value:"0.007",style:"width:160px"},bar);
  const pressWValue = el("div",{textContent:"0.007",style:"font-size:10px;color:#fff;text-align:center;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  
  el("div",{textContent:"🔍 Plate Detail:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Complexity of plate texture - more octaves = more detail)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const detail = el("input",{type:"range",min:"1",max:"5",step:"1",value:"3",style:"width:160px"},bar);
  const detailValue = el("div",{textContent:"3 octaves",style:"font-size:10px;color:#fff;text-align:center;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  
  el("div",{textContent:"🎨 Texture Intensity:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Strength of grain and noise effects)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const textureIntensity = el("input",{type:"range",min:"0",max:"1",step:"0.01",value:"0.5",style:"width:160px"},bar);
  const textureValue = el("div",{textContent:"0.50",style:"font-size:10px;color:#fff;text-align:center;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  
  el("div",{textContent:"🌊 Noise Style:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Type of texture grain and noise pattern)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const noiseStyle = el("select",{style:"width:160px;margin-bottom:10px"},bar);
  const noiseTypes = [
    {value:"print",text:"Print Grain"},
    {value:"paper",text:"Paper Texture"},
    {value:"ink",text:"Ink Particles"},
    {value:"mixed",text:"Mixed (Default)"}
  ];
  noiseTypes.forEach(n=>{ 
    const o = el("option",{value:n.value},noiseStyle); 
    o.textContent=n.text;
    if(n.value === "mixed") o.selected = true;
  });
  
  el("div",{textContent:"📐 Canvas Resolution:",style:"margin-bottom:5px;font-weight:bold;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,0.8)"},bar);
  el("div",{textContent:"(Size of the canvas - higher = more detail but slower)",style:"font-size:11px;color:#ccc;margin-bottom:3px;text-shadow:0 1px 1px rgba(0,0,0,0.8)"},bar);
  const canvasSize = el("select",{style:"width:160px;margin-bottom:10px"},bar);
  const sizes = [
    {value:"256",text:"256px (Fast)"},
    {value:"512",text:"512px (Preview)"},
    {value:"1024",text:"1024px (HD)"}
  ];
  sizes.forEach(s=>{ 
    const o = el("option",{value:s.value},canvasSize); 
    o.textContent=s.text;
    if(s.value === "512") o.selected = true;
  });

  el("div",{style:"margin-top:15px;margin-bottom:10px"},bar);
  const btnRand = el("button",{style:"margin-right:10px;padding:8px 12px;background:#4CAF50;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:bold"},bar); 
  btnRand.textContent="🎲 New Seed";
  el("div",{textContent:"(Generate new random pattern)",style:"font-size:10px;color:#ccc;margin-top:2px;margin-bottom:8px"},bar);
  
  const btnExport = el("button",{style:"padding:8px 12px;background:#2196F3;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:bold"},bar); 
  btnExport.textContent="💾 Export 4K";
  el("div",{textContent:"(Download high-resolution PNG)",style:"font-size:10px;color:#ccc;margin-top:2px;margin-bottom:8px"},bar);
  
  // Add toggle button for UI
  const btnToggle = el("button",{style:"position:fixed;top:10px;right:10px;padding:8px 12px;background:#FF9800;color:#fff;border:none;border-radius:5px;cursor:pointer;z-index:10;font-weight:bold"},document.body);
  btnToggle.textContent="👁️ Toggle UI";
  let uiVisible = true;
  btnToggle.onclick = () => {
    uiVisible = !uiVisible;
    bar.style.display = uiVisible ? "block" : "none";
  };

  function apply(){
    if(!window.params) return; // Wait for sketch to initialize
    
    window.params.seed = parseInt(sSeed.value);
    window.params.palette = sPalette.value;
    window.params.thresholdHigh = parseFloat(tH.value);
    window.params.thresholdMedium = parseFloat(tM.value);
    window.params.wipeAngle = parseFloat(wipeA.value);
    window.params.wipeStrength = parseFloat(wipeS.value);
    window.params.pressWarpStrength = parseFloat(pressW.value);
    window.params.detail = parseInt(detail.value);
    window.params.textureIntensity = parseFloat(textureIntensity.value);
    window.params.noiseStyle = noiseStyle.value;
    window.params.inkOrder = ["low","medium","high"];
    
    // Update value displays
    tHValue.textContent = parseFloat(tH.value).toFixed(2);
    tMValue.textContent = parseFloat(tM.value).toFixed(2);
    wipeAValue.textContent = Math.round(parseFloat(wipeA.value)) + "°";
    wipeSValue.textContent = parseFloat(wipeS.value).toFixed(2);
    pressWValue.textContent = parseFloat(pressW.value).toFixed(3);
    detailValue.textContent = parseInt(detail.value) + " octaves";
    textureValue.textContent = parseFloat(textureIntensity.value).toFixed(2);
    
    // Handle canvas size change
    const newSize = parseInt(canvasSize.value);
    if(window.resizeCanvas && newSize !== window.currentCanvasSize) {
      window.currentCanvasSize = newSize;
      window.resizeCanvas(newSize, newSize);
      if(window.vis) window.vis = new Viscosity(newSize, newSize, window.params);
    }
    
    if(window.vis){ window.vis.setParams(window.params); }
    if(window.redrawAll) window.redrawAll();
  }

  [sSeed,sPalette,tH,tM,wipeA,wipeS,pressW,detail,textureIntensity,noiseStyle,canvasSize].forEach(e=>e.addEventListener("input",apply));
  btnRand.onclick = ()=>{ sSeed.value = Math.floor(Math.random()*1e9); apply(); };
  btnExport.onclick = ()=>{ if(window.exportPNG) window.exportPNG(4096); };

  // expose
  window.applyUI = apply;
  
  // Wait for sketch to initialize, then sync UI with current params
  function waitForSketch() {
    if(window.params && window.vis) {
      // Sync UI controls with current params
      sSeed.value = window.params.seed;
      sPalette.value = window.params.palette;
      tH.value = window.params.thresholdHigh;
      tM.value = window.params.thresholdMedium;
      wipeA.value = window.params.wipeAngle;
      wipeS.value = window.params.wipeStrength;
      pressW.value = window.params.pressWarpStrength;
      detail.value = window.params.detail;
      
      // Add loading indicator
      const loading = el("div",{textContent:"Ready",style:"color:#0f0;margin-top:10px;font-size:10px"},bar);
      setTimeout(() => loading.textContent = "Ready", 1000);
    } else {
      setTimeout(waitForSketch, 100);
    }
  }
  
  // Ensure UI is created after DOM is ready
  if(document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(waitForSketch, 100));
  } else {
    setTimeout(waitForSketch, 100);
  }
})();
