#!/usr/bin/env node
const fs = require("fs");
const PNG = require("pngjs").PNG;
const Path = require("path");
const { program } = require("commander");
const { convertIconToHex } = require("./core/icon");

program
  .name("gbs-collision-tile-generator")
  .description(
    "A tool for creating collision tile images for use in GB Studio scene type plugins",
  )
  .requiredOption(
    "-i, --image <filename>",
    "Path to the icon PNG file (8x8 pixels)",
  )
  .option("-v, --verbose", "Enable verbose call trace output")
  .helpOption("-h, --help", "Display help for command")
  .parse(process.argv);

const options = program.opts();

const iconData = fs.readFileSync(options.image);
const pngData = PNG.sync.read(iconData);

// Main execution
const main = async () => {
  try {
    const hex = convertIconToHex(pngData);

    if (options.verbose) {
      console.log(`Input image: ${options.image}`);
      console.log(`Hex output: ${hex}`);
      console.log("Usage:\n");
      console.log(`      "collisionTiles": [
        {
          "key": "${Path.basename(options.image, Path.extname(options.image))}",
          "name": "${Path.basename(options.image, Path.extname(options.image))}",
          "color": "#FA2828FF",
          "icon": "${hex}",
          "mask": 240,
          "flag": 128
        },`);
    } else {
      console.log(hex);
    }
    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

main().catch(console.error);
