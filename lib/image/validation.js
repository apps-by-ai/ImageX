import { SUPPORTED_IMAGE_FORMATS } from "./formats.js";

const SIGNATURES = [
  {
    mime: "image/jpeg",
    test: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  },
  {
    mime: "image/png",
    test: (bytes) =>
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a,
  },
  {
    mime: "image/webp",
    test: (bytes) =>
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP",
  },
];

export async function sniffImageMime(file) {
  if (!file || file.size < 12) {
    throw new Error("This file is empty or too small to be a supported image.");
  }

  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const match = SIGNATURES.find(({ test }) => test(bytes));

  if (!match) {
    throw new Error("Unsupported image format. Choose a JPG, PNG, or WebP image.");
  }

  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
  const supported = SUPPORTED_IMAGE_FORMATS[match.mime];
  if (!supported.extensions.includes(extension)) {
    throw new Error("The file extension does not match the image format.");
  }

  if (file.type && file.type.toLowerCase() !== match.mime) {
    throw new Error("The file type does not match its contents.");
  }

  return match.mime;
}

async function decodeWithImageElement(file, mime) {
  const imageUrl = URL.createObjectURL(new Blob([file], { type: mime }));
  try {
    const image = new Image();
    image.src = imageUrl;
    if (typeof image.decode === "function") {
      await image.decode();
    } else {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error("Image could not be decoded."));
      });
    }
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("Image could not be decoded.");
    }
    return { width: image.naturalWidth, height: image.naturalHeight };
  } catch {
    throw new Error("Image could not be decoded. The file may be damaged or incomplete.");
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export async function validateImageFile(file) {
  const mime = await sniffImageMime(file);
  let dimensions;

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(new Blob([file], { type: mime }));
      dimensions = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
    } catch {
      dimensions = await decodeWithImageElement(file, mime);
    }
  } else {
    dimensions = await decodeWithImageElement(file, mime);
  }

  if (!dimensions.width || !dimensions.height) {
    throw new Error("Image dimensions could not be read.");
  }

  return { mime, ...dimensions };
}
