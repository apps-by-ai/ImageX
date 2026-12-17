const EXIF_ORIENTATION = 0x0112;

let exifrPromise;

async function getExifr() {
  exifrPromise ??= import("exifr/dist/lite.esm.mjs");
  return exifrPromise;
}

export async function readJpegExif(file) {
  const exifr = await getExifr();
  return exifr.parse(file, { translateValues: false });
}

export function hasPreservableExif(metadata) {
  return Boolean(
    metadata &&
      Object.entries(metadata).some(
        ([key, value]) => key !== "Orientation" && value !== undefined && value !== null,
      ),
  );
}

function normalizedValue(value) {
  return JSON.stringify(value, (_, nested) =>
    nested instanceof Date ? nested.toISOString() : nested,
  );
}

export function compareExifMetadata(source, output) {
  const sourceEntries = Object.entries(source ?? {}).filter(
    ([key, value]) => key !== "Orientation" && value !== undefined && value !== null,
  );
  const missing = sourceEntries
    .filter(([key, value]) => normalizedValue(value) !== normalizedValue(output?.[key]))
    .map(([key]) => key);
  const outputOrientation = output?.Orientation;
  const orientationIsNormalized =
    outputOrientation === undefined || Number(outputOrientation) === 1;

  return { preserved: missing.length === 0 && orientationIsNormalized, missing, orientationIsNormalized };
}

export async function readExifOrientation(file) {
  const exifr = await getExifr();
  const orientation = await exifr.orientation(file);
  if (orientation === undefined || orientation === null) return 1;
  const normalized = Number(orientation);
  if (!Number.isInteger(normalized) || normalized < 1 || normalized > 8) {
    throw new Error("The image has an invalid EXIF orientation value.");
  }
  return normalized;
}

export { EXIF_ORIENTATION };
