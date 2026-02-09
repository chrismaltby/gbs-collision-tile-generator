const convertBitsToHex = (bits) => {
  if (bits.length !== 64) {
    throw new Error(`Bits array must be 64 elements (got ${bits.length})`);
  }

  const hex = bits
    .join("")
    .match(/.{1,4}/g)
    .map((nibble) => parseInt(nibble, 2).toString(16))
    .join("")
    .toUpperCase();

  return hex;
};

const convertIconToHex = (pngData) => {
  if (pngData.width !== 8 || pngData.height !== 8) {
    throw new Error(
      `Image must be 8x8 pixels (got ${pngData.width}x${pngData.height})`,
    );
  }

  const bits = [];
  for (let i = 0; i < pngData.data.length; i += 4) {
    const r = pngData.data[i];
    const g = pngData.data[i + 1];
    const b = pngData.data[i + 2];
    const a = pngData.data[i + 3];
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    bits.push(gray < 128 ? 1 : 0);
  }

  return convertBitsToHex(bits);
};

module.exports = { convertIconToHex, convertBitsToHex };
