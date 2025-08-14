/* exported Exporter */
const Exporter = {
  async exportPNG(vis, params, size){
    const g = createGraphics(size, size);
    const img = vis.renderToImage(size, size, params);
    g.image(img, 0, 0, size, size);
    g.saveCanvas(`viscosity_${params.seed}_${size}`, "png");
  }
};
