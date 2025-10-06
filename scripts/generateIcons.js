#!/usr/bin/env node

/**
 * Generate PNG icons from SVG using sharp
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, '../icons/icon.svg');
const sizes = [16, 32, 48, 128];

console.log('🎨 Generating PNG icons from SVG...');
console.log();

async function generateIcons() {
  for (const size of sizes) {
    const outputPath = path.join(__dirname, `../icons/icon${size}.png`);

    try {
      await sharp(svgPath)
        .resize(size, size)
        .png()
        .toFile(outputPath);

      console.log(`✓ Generated ${size}x${size} icon: icons/icon${size}.png`);
    } catch (error) {
      console.error(`✗ Failed to generate ${size}x${size} icon:`, error.message);
    }
  }

  console.log();
  console.log('✨ Done! Icons generated successfully.');
}

generateIcons().catch(console.error);
