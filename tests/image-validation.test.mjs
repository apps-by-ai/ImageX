import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { compareExifMetadata, readExifOrientation, readJpegExif } from "../lib/image/metadata.js";
import { sniffImageMime } from "../lib/image/validation.js";

const require = createRequire(import.meta.url);
const jpegEncoder = require("jpeg-js");

class TestFileReader {
  constructor() {
    this.listeners = new Map();
  }

  addEventListener(type, callback) {
    const callbacks = this.listeners.get(type) ?? [];
    callbacks.push(callback);
    this.listeners.set(type, callbacks);
  }

  dispatch(type) {
    const event = { target: this };
    this[`on${type}`]?.(event);
    for (const callback of this.listeners.get(type) ?? []) callback(event);
  }

  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.dispatch("load");
      this.dispatch("loadend");
    }, (error) => {
      this.error = error;
      this.dispatch("error");
    });
  }
}

globalThis.window = globalThis;
globalThis.FileReader = TestFileReader;
const { default: imageCompression } = await import("browser-image-compression");

function makeOrientationJpeg(orientation) {
  const pixels = Buffer.from([
    245, 35, 40, 255, 30, 210, 65, 255,
    28, 72, 230, 255, 242, 203, 20, 255,
  ]);
  const jpeg = jpegEncoder.encode({ width: 2, height: 2, data: pixels }, 95).data;
  const make = Buffer.from("ImageX Test\0", "ascii");
  const model = Buffer.from("Fixture Camera\0", "ascii");
  const tiffDataOffset = 50;
  const tiff = Buffer.alloc(tiffDataOffset + make.length + model.length);

  tiff.write("II", 0, "ascii");
  tiff.writeUInt16LE(42, 2);
  tiff.writeUInt32LE(8, 4);
  tiff.writeUInt16LE(3, 8);

  // Orientation is the first tag. EXIF IFD0 stores a SHORT value inline.
  tiff.writeUInt16LE(0x0112, 10);
  tiff.writeUInt16LE(3, 12);
  tiff.writeUInt32LE(1, 14);
  tiff.writeUInt16LE(orientation, 18);

  tiff.writeUInt16LE(0x010f, 22);
  tiff.writeUInt16LE(2, 24);
  tiff.writeUInt32LE(make.length, 26);
  tiff.writeUInt32LE(tiffDataOffset, 30);

  tiff.writeUInt16LE(0x0110, 34);
  tiff.writeUInt16LE(2, 36);
  tiff.writeUInt32LE(model.length, 38);
  tiff.writeUInt32LE(tiffDataOffset + make.length, 42);
  tiff.writeUInt32LE(0, 46);
  make.copy(tiff, tiffDataOffset);
  model.copy(tiff, tiffDataOffset + make.length);

  const exifPayload = Buffer.concat([Buffer.from("Exif\0\0", "binary"), tiff]);
  const app1Header = Buffer.alloc(4);
  app1Header[0] = 0xff;
  app1Header[1] = 0xe1;
  app1Header.writeUInt16BE(exifPayload.length + 2, 2);

  return new File(
    [Buffer.concat([jpeg.subarray(0, 2), app1Header, exifPayload, jpeg.subarray(2)])],
    `orientation-${orientation}.jpg`,
    { type: "image/jpeg" },
  );
}

test("reads all eight JPEG EXIF orientation values before compression", async (t) => {
  for (let orientation = 1; orientation <= 8; orientation += 1) {
    await t.test(`orientation ${orientation}`, async () => {
      const file = makeOrientationJpeg(orientation);
      assert.equal(await imageCompression.getExifOrientation(file), orientation);
      assert.equal(await readExifOrientation(file), orientation);
    });
  }
});

test("copies supported JPEG EXIF and normalizes orientation to 1", async (t) => {
  for (const orientation of [1, 2, 3, 4, 5, 6, 7, 8]) {
    await t.test(`preserve orientation ${orientation}`, async () => {
      const source = makeOrientationJpeg(orientation);
      const sourceExif = await readJpegExif(source);
      const cleanJpeg = new Blob([
        jpegEncoder.encode({
          width: 2,
          height: 2,
          data: Buffer.from([245, 35, 40, 255, 30, 210, 65, 255, 28, 72, 230, 255, 242, 203, 20, 255]),
        }, 95).data,
      ], { type: "image/jpeg" });
      const output = await imageCompression.copyExifWithoutOrientation(source, cleanJpeg);
      const outputExif = await readJpegExif(output);

      assert.equal(outputExif.Orientation, 1);
      assert.equal(outputExif.Make, "ImageX Test");
      assert.equal(outputExif.Model, "Fixture Camera");
      assert.deepEqual(compareExifMetadata(sourceExif, outputExif), {
        preserved: true,
        missing: [],
        orientationIsNormalized: true,
      });
    });
  }
});

test("detects JPG, PNG, and WebP by file signature", async () => {
  const files = [
    [new File([Buffer.from("ffd8ff000000000000000000", "hex")], "photo.jpg", { type: "image/jpeg" }), "image/jpeg"],
    [new File([Buffer.from("89504e470d0a1a0a00000000", "hex")], "photo.png", { type: "image/png" }), "image/png"],
    [new File([Buffer.from("524946460400000057454250", "hex")], "photo.webp", { type: "image/webp" }), "image/webp"],
  ];

  for (const [file, expected] of files) assert.equal(await sniffImageMime(file), expected);
});

test("rejects misleading extensions and MIME types", async () => {
  const pngNamedJpeg = new File([Buffer.from("89504e470d0a1a0a00000000", "hex")], "photo.jpg", { type: "image/jpeg" });
  await assert.rejects(sniffImageMime(pngNamedJpeg), /extension does not match/i);

  const jpegWithWrongMime = new File([Buffer.from("ffd8ff000000000000000000", "hex")], "photo.jpg", { type: "image/png" });
  await assert.rejects(sniffImageMime(jpegWithWrongMime), /type does not match/i);
});
