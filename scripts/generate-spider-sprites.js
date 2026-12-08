const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.resolve(__dirname, "..");
const SOURCE_SET = path.join(ROOT, "sprites", "bahay");

const STATES = {
  idle: 3,
  walk: 4,
  jump: 7,
  attack: 4,
  web: 4,
  guard: 4,
  hit: 6,
  recover: 7,
  death: 6,
  telegraph: 3,
  status: 6
};

const PALETTES = {
  // Playable spiders
  tinik:    { hue: 4,   satScale: 1.75, satMin: 0.58, satMax: 0.88, lightScale: 1.06 },
  kuryente: { hue: 46,  satScale: 2.00, satMin: 0.72, satMax: 0.96, lightScale: 1.24 },
  ekis:     { hue: 172, satScale: 1.55, satMin: 0.48, satMax: 0.80, lightScale: 1.20 },
  talon:    { hue: 280, satScale: 1.65, satMin: 0.52, satMax: 0.84, lightScale: 1.15 },

  // Menacing "bad" enemy palettes
  alikabok: { hue: 210, satScale: 0.55, satMin: 0.12, satMax: 0.25, lightScale: 0.72, eye: [255, 40, 48] },
  kalawang: { hue: 356, satScale: 1.85, satMin: 0.65, satMax: 0.88, lightScale: 0.76, eye: [255, 220, 60] },
  putik:    { hue: 112, satScale: 1.70, satMin: 0.54, satMax: 0.82, lightScale: 0.72, eye: [255, 55, 45] },
  hangin:   { hue: 232, satScale: 1.60, satMin: 0.50, satMax: 0.78, lightScale: 0.72, eye: [255, 65, 95] },
  itim:     { hue: 268, satScale: 0.50, satMin: 0.14, satMax: 0.30, lightScale: 0.48, eye: [255, 36, 36] },
  kidlat:   { hue: 78,  satScale: 1.85, satMin: 0.64, satMax: 0.88, lightScale: 0.82, eye: [255, 48, 48] },
  reyna:    { hue: 324, satScale: 1.90, satMin: 0.65, satMax: 0.90, lightScale: 0.74, eye: [255, 240, 110] }
};

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function decodePng(buf) {
  let offset = 8;
  let width = 0;
  let height = 0;
  const idats = [];

  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString("ascii", offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
    } else if (type === "IDAT") {
      idats.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + len;
  }

  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = width * 4;
  const pixels = Buffer.alloc(width * height * 4);

  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const out = pixels.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? pixels.subarray((y - 1) * stride, y * stride) : null;

    for (let i = 0; i < stride; i++) {
      const x = row[i];
      const a = i >= 4 ? out[i - 4] : 0;
      const b = prev ? prev[i] : 0;
      const c = prev && i >= 4 ? prev[i - 4] : 0;

      if (filter === 0) out[i] = x;
      else if (filter === 1) out[i] = (x + a) & 255;
      else if (filter === 2) out[i] = (x + b) & 255;
      else if (filter === 3) out[i] = (x + ((a + b) >> 1)) & 255;
      else out[i] = (x + paeth(a, b, c)) & 255;
    }
  }

  return { width, height, pixels };
}

function encodePng(width, height, pixels) {
  const stride = width * 4;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter None
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0))
  ]);
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s, l];
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(h + 1 / 3) * 255),
    Math.round(hue2rgb(h) * 255),
    Math.round(hue2rgb(h - 1 / 3) * 255)
  ];
}

function recolorPixels(srcPixels, palette) {
  const out = Buffer.from(srcPixels);
  for (let i = 0; i < out.length; i += 4) {
    const a = out[i + 3];
    if (a < 16) continue;

    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const [h, s, l] = rgbToHsl(r, g, b);

    // Preserve dark outlines, near-white highlights, and cool web/effect tones
    const isEyeTone = palette.eye && h <= 16 && s >= 0.55 && l >= 0.28 && l <= 0.72;
    if (isEyeTone) {
      out[i] = palette.eye[0];
      out[i + 1] = palette.eye[1];
      out[i + 2] = palette.eye[2];
      continue;
    }

    const isWarmSpiderTone = h <= 65 || h >= 320;
    if (!isWarmSpiderTone || l < 0.13 || l > 0.92 || s < 0.11) {
      continue;
    }

    const newS = Math.max(palette.satMin, Math.min(palette.satMax, s * palette.satScale));
    const newL = Math.max(0.14, Math.min(0.86, l * palette.lightScale));
    const [nr, ng, nb] = hslToRgb(palette.hue, newS, newL);
    out[i] = nr;
    out[i + 1] = ng;
    out[i + 2] = nb;
  }
  return out;
}

let generated = 0;
for (const [spiderId, palette] of Object.entries(PALETTES)) {
  for (const [state, count] of Object.entries(STATES)) {
    const outDir = path.join(ROOT, "sprites", spiderId, state);
    fs.mkdirSync(outDir, { recursive: true });
    for (let idx = 0; idx < count; idx++) {
      const srcFile = path.join(SOURCE_SET, state, `frame_${idx}.png`);
      if (!fs.existsSync(srcFile)) continue;
      const { width, height, pixels } = decodePng(fs.readFileSync(srcFile));
      const recolored = recolorPixels(pixels, palette);
      fs.writeFileSync(path.join(outDir, `frame_${idx}.png`), encodePng(width, height, recolored));
      generated++;
    }
  }
}

console.log(`Generated ${generated} recolored sprite frames for playable and enemy spiders.`);
