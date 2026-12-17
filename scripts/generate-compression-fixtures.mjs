import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import jpeg from "jpeg-js";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = resolve(projectRoot, "tests/.generated");
await mkdir(outputDirectory, { recursive: true });

function makePixels(width, height) {
  const data = Buffer.alloc(width * height * 4);
  const colors = [
    [233, 69, 71],
    [48, 190, 95],
    [49, 92, 220],
    [241, 203, 43],
  ];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const quadrant = (y >= height / 2 ? 2 : 0) + (x >= width / 2 ? 1 : 0);
      const offset = (y * width + x) * 4;
      data.set([...colors[quadrant], 255], offset);
    }
  }
  return data;
}

function addExif(jpegBytes, orientation) {
  const make = Buffer.from("ImageX Test\0", "ascii");
  const model = Buffer.from("Fixture Camera\0", "ascii");
  const ifdOffset = 8;
  const entriesOffset = ifdOffset + 2;
  const makeOffset = entriesOffset + 3 * 12 + 4;
  const modelOffset = makeOffset + make.length;
  const tiff = Buffer.alloc(modelOffset + model.length);
  tiff.write("II", 0, "ascii");
  tiff.writeUInt16LE(42, 2);
  tiff.writeUInt32LE(ifdOffset, 4);
  tiff.writeUInt16LE(3, ifdOffset);

  tiff.writeUInt16LE(0x0112, entriesOffset);
  tiff.writeUInt16LE(3, entriesOffset + 2);
  tiff.writeUInt32LE(1, entriesOffset + 4);
  tiff.writeUInt16LE(orientation, entriesOffset + 8);

  tiff.writeUInt16LE(0x010f, entriesOffset + 12);
  tiff.writeUInt16LE(2, entriesOffset + 14);
  tiff.writeUInt32LE(make.length, entriesOffset + 16);
  tiff.writeUInt32LE(makeOffset, entriesOffset + 20);

  tiff.writeUInt16LE(0x0110, entriesOffset + 24);
  tiff.writeUInt16LE(2, entriesOffset + 26);
  tiff.writeUInt32LE(model.length, entriesOffset + 28);
  tiff.writeUInt32LE(modelOffset, entriesOffset + 32);
  tiff.writeUInt32LE(0, entriesOffset + 36);
  make.copy(tiff, makeOffset);
  model.copy(tiff, modelOffset);

  const payload = Buffer.concat([Buffer.from("Exif\0\0", "binary"), tiff]);
  const marker = Buffer.alloc(4);
  marker[0] = 0xff;
  marker[1] = 0xe1;
  marker.writeUInt16BE(payload.length + 2, 2);
  return Buffer.concat([jpegBytes.subarray(0, 2), marker, payload, jpegBytes.subarray(2)]);
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data = Buffer.alloc(0)) {
  const name = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([length, name, data, checksum]);
}

function makePng(width, height) {
  const pixels = makePixels(width, height);
  const rows = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    rows[rowStart] = 0;
    pixels.copy(rows, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    pngChunk("IHDR", header),
    pngChunk("IDAT", deflateSync(rows)),
    pngChunk("IEND"),
  ]);
}

const width = 64;
const height = 40;
const pixels = makePixels(width, height);
for (let orientation = 1; orientation <= 8; orientation += 1) {
  const encoded = jpeg.encode({ width, height, data: pixels }, 94).data;
  await writeFile(resolve(outputDirectory, `orientation-${orientation}.jpg`), addExif(encoded, orientation));
}

await writeFile(resolve(outputDirectory, "sample.png"), makePng(width, height));
await writeFile(
  resolve(outputDirectory, "sample.webp"),
  Buffer.from("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEAAUAmJaQAA3AA/v89WAAAAA==", "base64"),
);
await writeFile(resolve(outputDirectory, "corrupt.jpg"), Buffer.from("ffd8ff000000000000000000", "hex"));
console.log(`Generated test images in ${outputDirectory}`);
