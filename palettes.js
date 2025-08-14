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
