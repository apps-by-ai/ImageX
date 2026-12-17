# Phase 2 Verification

## Automated checks

- `npm test`: 20 checks passed. This covers JPG, PNG, and WebP file signatures; rejection of misleading MIME types/extensions; EXIF orientation reads for values 1–8; and supported JPEG EXIF copying with output orientation normalized to 1.
- `npm run build`: passed. Next.js generated the static export, including `/image-compressor`, `sitemap.xml`, and `robots.txt`.

## Browser checks

Checked the local tool in a Chromium-based browser:

- Compressed PNG, WebP, and JPEG files, including a bulk queue.
- Processed JPEG samples with EXIF orientations 1–8. Input and output dimensions matched the expected landscape/portrait dimensions, including the dimension-swapping orientations.
- With JPEG metadata preservation enabled, supported EXIF was reported as preserved and orientation normalized to 1. With it disabled, the JPEG result reported metadata removed.
- A corrupt JPEG was rejected with a readable error while other queued images continued.
- The ZIP download action produced a browser download. Archive contents were not independently inspected.

## Manual follow-up

- Verify the cancellation button in a stable browser session. The local browser tab returned to the homepage during this check, so cancellation was not confirmed end to end.
- Verify decoded pixel appearance for mirrored EXIF orientations 2, 4, 5, and 7, in addition to dimensions.
- Test Firefox, desktop Safari, and iOS Safari when available. Their browser-specific image decoding and worker behavior were not checked in this environment.
- Verify the ZIP archive opens and contains every successful result.
