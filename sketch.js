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
