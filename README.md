# gbs-collision-tile-generator

Copyright (c) 2026 Chris Maltby, released under the [MIT license](https://opensource.org/licenses/MIT).

A tool for creating collision tile images for use in [GB Studio](https://github.com/chrismaltby/gb-studio) scene type plugins.

## Installation

### For CLI Usage

- Install [NodeJS](https://nodejs.org/) (required version is given in [.nvmrc](.nvmrc))

```bash
> cd gbs-collision-tile-generator
> corepack enable
> yarn
```

## CLI Usage

```bash
> node src/gbs-collision-tile-generator.js -i path/to/image.png
```

Optionally you can run without installing using npx

```bash
> npx https://github.com/chrismaltby/gbs-collision-tile-generator.git -i path/to/image.png
```
