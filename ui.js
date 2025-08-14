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
