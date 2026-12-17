export const SUPPORTED_IMAGE_FORMATS = {
  "image/jpeg": {
    label: "JPEG",
    extensions: [".jpg", ".jpeg"],
    lossy: true,
    metadata: true,
  },
  "image/png": {
    label: "PNG",
    extensions: [".png"],
    lossy: false,
    metadata: false,
  },
  "image/webp": {
    label: "WebP",
    extensions: [".webp"],
    lossy: true,
    metadata: false,
  },
};

export function extensionForMime(mime) {
  return {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
  }[mime] ?? ".img";
}

export function compressedFilename(filename, mime) {
  const withoutExtension = filename.replace(/\.[^.]*$/, "");
  return `${withoutExtension}-compressed${extensionForMime(mime)}`;
}
