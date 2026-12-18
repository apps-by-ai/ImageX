import { compressedFilename, extensionForMime } from "./formats.js";
import {
  compareExifMetadata,
  hasPreservableExif,
  readJpegExif,
} from "./metadata.js";
import { validateImageFile } from "./validation.js";

const WORKER_LIBRARY_URL = "/workers/browser-image-compression.js";

export function formatProcessingError(error) {
  if (error?.name === "AbortError") return "Processing cancelled.";
  if (error?.name === "NotReadableError") return "The image could not be read.";
  if (error?.name === "QuotaExceededError") {
    return "Your browser may not have enough memory for this image. Try a smaller image or close other tabs.";
  }
  return error?.message || "Processing failed. Please try this image again.";
}

async function getDimensions(blob) {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(blob);
    const dimensions = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return dimensions;
  }

  const previewUrl = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = previewUrl;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(previewUrl);
  }
}

export async function compressImage(file, settings, signal, onProgress = () => {}) {
  if (signal?.aborted) throw new DOMException("Processing cancelled.", "AbortError");

  onProgress(3);
  const validation = await validateImageFile(file);
  onProgress(8);
  const imageCompressionModule = await import("browser-image-compression");
  const imageCompression = imageCompressionModule.default;
  onProgress(10);

  // Read EXIF before asking the compressor to normalize pixels. Its own
  // browser-aware path chooses automatic decoding OR a manual transform.
  const orientation =
    validation.mime === "image/jpeg" ? await imageCompression.getExifOrientation(file) : 1;
  if (signal?.aborted) throw new DOMException("Processing cancelled.", "AbortError");
  onProgress(12);

  let sourceExif;
  let sourceExifReadFailed = false;
  let preserveRequested = Boolean(settings.preserveMetadata);
  if (preserveRequested && validation.mime === "image/jpeg") {
    try {
      sourceExif = await readJpegExif(file);
    } catch {
      sourceExifReadFailed = true;
    }
  }

  const typedFile =
    file.type === validation.mime
      ? file
      : new File([file], file.name, { type: validation.mime, lastModified: file.lastModified });

  const onLibraryProgress = (percent) => onProgress(12 + Math.round(percent * 0.7));
  let output = await imageCompression(typedFile, {
    ...(settings.targetSizeMB > 0 ? { maxSizeMB: settings.targetSizeMB } : {}),
    ...(settings.maxDimension > 0 ? { maxWidthOrHeight: settings.maxDimension } : {}),
    initialQuality: validation.mime === "image/png" ? 1 : settings.quality,
    fileType: validation.mime,
    exifOrientation: Number.isInteger(Number(orientation)) ? Number(orientation) : 1,
    preserveExif: false,
    useWebWorker: true,
    libURL: WORKER_LIBRARY_URL,
    signal,
    onProgress: onLibraryProgress,
  });

  let metadataStatus = "removed";
  let metadataMessage = "Metadata removed for privacy.";
  onProgress(84);

  if (preserveRequested && validation.mime !== "image/jpeg") {
    metadataStatus = "unsupported";
    metadataMessage = "EXIF preservation is currently supported for JPEG images only.";
  } else if (preserveRequested && validation.mime === "image/jpeg") {
    if (output.type !== "image/jpeg") {
      metadataStatus = "unsupported";
      metadataMessage = "The browser did not produce JPEG output, so JPEG EXIF could not be preserved.";
    } else if (sourceExifReadFailed) {
      metadataStatus = "warning";
      metadataMessage = "The image compressed successfully, but its original EXIF could not be read and preservation could not be verified.";
    } else if (!hasPreservableExif(sourceExif)) {
      metadataStatus = "none";
      metadataMessage = "No supported EXIF metadata was found in this image.";
    } else {
      try {
        // The library's helper copies the source JPEG APP1 EXIF segment and
        // sets Orientation to 1. We invoke it explicitly so failures are visible.
        output = await imageCompression.copyExifWithoutOrientation(typedFile, output);
        const outputExif = await readJpegExif(output);
        const verification = compareExifMetadata(sourceExif, outputExif);
        if (!verification.preserved) {
          metadataStatus = "warning";
          metadataMessage = `Some metadata could not be verified (${verification.missing.slice(0, 3).join(", ") || "orientation"}). The image pixels are still normalized.`;
        } else {
          metadataStatus = "preserved";
          metadataMessage = "Supported JPEG EXIF metadata preserved; orientation normalized to 1.";
        }
      } catch {
        metadataStatus = "warning";
        metadataMessage = "Compression succeeded, but JPEG EXIF could not be preserved. The output has correctly oriented pixels.";
      }
    }
  }

  if (signal?.aborted) throw new DOMException("Processing cancelled.", "AbortError");
  onProgress(92);
  const outputMime = output.type || validation.mime;
  const dimensions = await getDimensions(output);
  onProgress(100);

  return {
    blob: output,
    mime: outputMime,
    downloadName: compressedFilename(file.name, outputMime),
    originalDimensions: { width: validation.width, height: validation.height },
    outputDimensions: dimensions,
    orientation,
    metadataStatus,
    metadataMessage,
    targetMet: settings.targetSizeMB > 0 ? output.size <= settings.targetSizeMB * 1024 * 1024 : null,
    actualExtension: extensionForMime(outputMime),
  };
}
