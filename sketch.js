/* global Viscosity, Palettes, Exporter */
let vis, ui, params;

function setup(){
  // Position canvas to the right to make room for UI
  const canvas = createCanvas(512, 512);
  canvas.position(220, 10); // Move canvas to the right with more space
  pixelDensity(1);
  params = Viscosity.defaultParams();
  vis = new Viscosity(width, height, params);
  
  // Expose to global scope for UI access
  window.params = params;
  window.vis = vis;
  window.currentCanvasSize = 512;
  window.resizeCanvas = resizeCanvas;
  window.randomizeSeed = () => { params.seed = Math.floor(Math.random()*1e9); redrawAll(); };
  
  // Show loading message
  background(20);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(16);
  text("Generating viscosity print...", width/2, height/2);
  
  // Trigger initial render
  setTimeout(() => {
    redrawAll();
    noLoop();
  }, 100);
}

function draw(){ renderCurrent(); }

function renderCurrent(){
  background(20);
  
  // Show progress
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(14);
  text("Rendering...", width/2, height/2 - 20);
  
  // Use setTimeout to prevent blocking
  setTimeout(() => {
    const img = vis.renderToImage(width, height, params);
    image(img, 0, 0, width, height);
  }, 50);
}

function redrawAll(){
  vis.setParams(params);
  renderCurrent();
}

window.exportPNG = async (size=4096)=>{
  await Exporter.exportPNG(vis, params, size);
};
