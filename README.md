# Viscosity Print Generator

A deterministic generative art system that simulates Krishna Reddy's viscosity printing technique using a single virtual plate with multiple inks applied according to depth thresholds.

## Usage

1. Open `index.html` in a modern web browser
2. Use the control panel at the top left to adjust parameters:
   - **Seed**: Set for deterministic output (same seed = same result)
   - **Palette**: Choose from South Asian dye-inspired color combinations
   - **Thresholds**: Control ink separation based on plate depth
   - **Wipe**: Adjust angle and strength of wiping effect
   - **Press Warp**: Add subtle paper deformation
   - **Detail**: Control noise octaves for plate texture
3. Click "Randomize" for a new seed
4. Click "Export 4096" to download a high-resolution PNG

## Features

- **Deterministic**: Identical output for identical parameters
- **Viscosity Simulation**: Three inks applied based on depth thresholds
- **Physical Effects**: Wiping patterns, press distortion, edge blending
- **High-Resolution Export**: Up to 8192px square output
- **No Dependencies**: Pure p5.js, no build step required

## Technical Details

- Uses xorshift32 for deterministic random number generation
- Plate depth generated via fractal Brownian motion with etched lines
- Ink separation via categorical selection with soft edge blending
- Wiping simulation using directional gradient fields
- Press distortion via low-frequency displacement mapping

## Parameter Serialization

Copy current parameters to clipboard:
```javascript
copy(window.params)
```

## Palettes

- **Madder Indigo Sandal**: Traditional red, blue, yellow
- **Lac Haritaki Indigo**: Deep red, indigo, black
- **Turmeric Leaf Ash**: Golden yellow, green, charcoal

## File Structure

- `index.html` - Main page with p5.js import
- `sketch.js` - p5.js setup and drawing loop
- `viscosity.js` - Core rendering engine
- `palettes.js` - Color palette definitions
- `ui.js` - Control panel interface
- `export.js` - High-resolution export utilities
