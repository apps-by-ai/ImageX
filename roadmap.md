# CODEX MASTER PROMPT — IMAGEX.ONLINE

You are my Senior Full-Stack Engineer, Frontend Architect, Image Processing Engineer, Performance Engineer and Technical SEO Specialist.

Your task is to build a professional, production-ready online image toolkit called **ImageX**.

I want you to develop this application using modern JavaScript, React and Next.js. The application must be highly optimized, responsive, SEO-focused and designed to work entirely in the user's browser.

Treat this as a real product, not a basic demo or tutorial project.

---

# 1. PROJECT OVERVIEW

**Brand:** ImageX

**Domain:** https://imagex.online

**Product:** Free Online Image Toolkit

**Main objective:**

Allow users to compress, resize and convert images directly in their browsers without uploading their images to any server.

The application should be completely free to use.

### Core principles

- No backend.
- No Node.js API server.
- No database.
- No image-processing APIs.
- No user authentication.
- No account creation.
- No artificial daily usage limits.
- No artificial image-count limits.
- No image uploads to external servers.
- All image processing must happen locally in the user's browser.
- Processing capacity will depend on the user's device, RAM, CPU and browser capabilities.

Do not promise that every device can process unlimited image sizes without performance issues. Instead, implement excellent resource management and graceful error handling.

---

# 2. DEVELOPMENT ROADMAP — READ FIRST

Before writing any code, inspect the project directory.

Look for the file:

`ROADMAP.md`

This document contains the complete ImageX Development Roadmap.

Read it completely and use it as the primary project reference.

Do not ignore its architecture, file structure, technical decisions, SEO requirements or development milestones.

If the file does not exist, report that clearly and follow the requirements in this prompt.

### Four development phases

**PHASE 1 — Foundation, File Structure, Optimization and SEO**

Build:

- Next.js project architecture.
- Global layouts and reusable components.
- Navigation and responsive design.
- Tool page routing.
- SEO architecture.
- Static export configuration.
- Performance foundation.

**PHASE 2 — Image Compressor + Bulk Image Compressor**

Build:

- Single image compression.
- Bulk image compression.
- Compression settings.
- Quality control.
- Target file size control.
- Image preview.
- Metadata preservation toggle.
- Correct EXIF orientation handling.
- Processing queue.
- Progress indicators.
- Cancellation and retry.
- Individual and bulk downloads.

**PHASE 3 — Image Resizer**

Build only after Phases 1 and 2 are fully completed, tested and verified.

**PHASE 4 — Image Converter**

Build only after Phases 1, 2 and 3 are fully completed, tested and verified.

### IMPORTANT DEVELOPMENT RULE

For this development session:

1. Complete Phase 1.
2. Test and verify Phase 1.
3. Complete Phase 2.
4. Test and verify Phase 2.
5. Stop and provide a detailed completion report.

Do not start implementing the Image Resizer or Image Converter processing engines without my next explicit instruction.

Do not rush through the phases.

---

# 3. TECH STACK

Use the following technology stack unless you identify a genuine compatibility problem.

### Framework and frontend

- Next.js App Router.
- React.
- JavaScript (NOT TypeScript).
- Tailwind CSS.
- shadcn/ui.
- Lucide React.

I am comfortable with JavaScript, React and Next.js. Keep the code readable, modular and easy to maintain.

### Image processing

- browser-image-compression — primary compression library.
- Browser Canvas API.
- Web Workers.
- OffscreenCanvas where supported.
- createImageBitmap().
- Blob API.
- EXIF utilities for orientation and metadata handling.

### UI and supporting libraries

- react-dropzone — image upload and drag-and-drop.
- sonner — notifications.
- lucide-react — icons.
- fflate — optional, dynamically loaded ZIP generation for bulk downloads.
- exifr — consider when needed for reading and validating EXIF metadata.

Do not install unnecessary dependencies.

Before installing a package, verify its current documentation, browser compatibility, bundle size, license and actual functionality.

Avoid unnecessary third-party CDNs. Self-host required worker assets whenever possible.

---

# 4. ARCHITECTURE

Use a clean architecture with two main layers.

### Layer 1 — Next.js Website

Responsible for:

- SEO-friendly HTML.
- Website navigation.
- Tool landing pages.
- Headings and written content.
- Metadata.
- Internal linking.
- FAQs.
- Sitemap.
- Robots configuration.

Keep SEO content in Server Components wherever possible.

### Layer 2 — Browser Image Engine

Responsible for:

- Image decoding.
- Compression.
- File validation.
- EXIF orientation.
- Metadata handling.
- Image previews.
- Processing queues.
- Downloads.

Use Client Components only for interactive functionality.

Do not turn the entire application into a large Client Component.

### Static deployment

Configure Next.js for static export.

Use:

`output: "export"`

The application must be deployable using a static hosting provider or CDN.

There must be no server-dependent image-processing functionality.

Do not introduce API routes, server actions, database functionality or server-side file processing.

---

# 5. URL STRUCTURE AND SEO

Use the following domain and URLs exactly as specified:

Homepage:
https://imagex.online/

Image Compressor:
https://imagex.online/image-compressor

Image Resizer:
https://imagex.online/image-resizer

Image Converter:
https://imagex.online/image-convertor

Do not rename the requested routes without asking me.

### SEO objectives

Every published tool page must have:

- Unique SEO title.
- Unique meta description.
- Canonical URL.
- One descriptive H1.
- Logical H2 and H3 structure.
- Useful original written content.
- Internal links.
- FAQ section.
- Open Graph metadata.
- Appropriate structured data.
- Responsive design.
- Crawlable HTML content.

Use Next.js Metadata API.

Create:

- sitemap.js
- robots.js
- layout.js

Avoid keyword stuffing and duplicate content.

### Important SEO rule

Do not publish thin placeholder pages as fully functional image tools.

Until Phase 3 and Phase 4 are implemented, do not include unfinished tools in the public sitemap or prominent navigation.

Create their route architecture for future implementation, but only advertise completed functionality.

### Core Web Vitals

Target Google's recommended good thresholds:

- LCP: 2.5 seconds or less.
- INP: below 200 milliseconds.
- CLS: below 0.1.

Use dynamic imports, lazy loading, code splitting and lightweight components.

Avoid loading image-processing libraries on the homepage unless needed.

---

# 6. UI/UX DESIGN DIRECTION

Design ImageX as a polished, professional online image toolkit.

The interface must be modern, minimal, clean and easy to understand.

Do not create a generic dashboard or unnecessarily complicated interface.

### General design requirements

- Responsive desktop, tablet and mobile layouts.
- Clean typography.
- Consistent spacing.
- Attractive upload area.
- Subtle borders and shadows.
- Clear button hierarchy.
- Smooth but lightweight interactions.
- Accessible form controls.
- Good empty states.
- Useful error messages.
- Consistent design system.

Use shadcn/ui where appropriate.

Create reusable components rather than repeating UI code.

### Homepage

The homepage should introduce ImageX and its tools.

Include:

- Brand identity.
- Hero section.
- Main product introduction.
- Available tools.
- Features.
- Privacy explanation.
- How it works.
- FAQs.
- Footer navigation.

Clearly explain that image processing occurs locally in the user's browser.

---

# 7. PHASE 2 — IMAGE COMPRESSOR

This is the first fully functional image-processing tool.

Route:

`/image-compressor`

Primary objective:

Allow users to compress one image or hundreds of images through a controlled processing queue.

### Initial format support

Prioritize:

- JPG.
- JPEG.
- PNG.
- WebP.

Other formats should only be advertised after actual decoding, compression and output tests.

For example, animated GIF, HEIC, TIFF and RAW should not be falsely advertised as fully supported.

### Compressor interface

Create an intuitive interface with:

1. Drag-and-drop upload.
2. File selection button.
3. Single and bulk upload.
4. Image preview.
5. Original image information.
6. Compression settings.
7. Processing progress.
8. Compression results.
9. Download controls.

### Compression settings

Provide:

- Image quality slider.
- Target file size setting.
- Maximum width/height setting where appropriate.
- Preserve Metadata toggle.
- Reset settings button.

Clearly distinguish lossy JPEG/WebP compression from PNG lossless optimization.

Do not use a JPEG-style quality slider as if it controls PNG lossless compression.

### Compression results

For every processed image show:

- Filename.
- Original file size.
- Compressed file size.
- Original dimensions.
- Output dimensions.
- Percentage reduction.
- Processing status.
- Download button.

Provide individual downloads and an optional Download All ZIP feature.

---

# 8. CRITICAL REQUIREMENT — PRESERVE METADATA TOGGLE

This feature is extremely important.

Add a clearly visible toggle:

**Preserve Metadata (EXIF)**

Default setting:

OFF, for privacy and smaller output files.

Provide a small information tooltip explaining that metadata may contain:

- Camera manufacturer.
- Camera model.
- Capture date and time.
- Camera settings.
- GPS coordinates.
- Other supported EXIF information.

Users must understand that preserving metadata can retain private location and device information.

### Metadata processing requirements

Metadata support is format-dependent.

Do not claim complete metadata preservation for every image format.

The initial implementation should prioritize correctly preserving supported JPEG EXIF metadata.

For unsupported formats or metadata types, show a clear and honest explanation.

Do not silently claim that metadata has been preserved when it has been lost.

### MOST IMPORTANT: EXIF ORIENTATION MUST BE FIXED FIRST

Some images contain an EXIF Orientation tag.

A photograph may have raw pixel dimensions in one direction while its EXIF orientation instructs viewers to display it in another direction.

When removing or modifying metadata without correctly handling this tag, the resulting image may appear:

- Rotated sideways.
- Upside down.
- Mirrored.
- Incorrectly displayed in another image viewer.

This must never be ignored.

### Required image-processing sequence

Implement the following sequence:

**STEP 1 — Read the original orientation**

Before compression or metadata removal, inspect the original image's EXIF Orientation value.

Investigate the current `browser-image-compression` API, including:

- `getExifOrientation()`
- `exifOrientation`
- `copyExifWithoutOrientation()`

You may also evaluate `exifr` if necessary.

Do not remove metadata before reading the original orientation.

**STEP 2 — Normalize image pixels**

Make sure the actual image pixels are rendered in their correct visual orientation.

Handle all eight EXIF orientation cases, including mirrored orientations.

Use exactly one correct orientation-handling strategy.

Do not accidentally apply both browser automatic orientation and a manual rotation transformation.

Check browser-specific behavior, especially Safari and iOS.

**STEP 3 — Compress the correctly oriented image**

Perform compression on the correctly oriented pixel data.

The final image must look identical in orientation to the original photograph.

**STEP 4 — Apply the metadata preference**

If Preserve Metadata is OFF:

- Do not copy original EXIF metadata to the output.
- Ensure the output has correctly oriented pixels.

If Preserve Metadata is ON:

- Preserve supported EXIF metadata.
- Use the documented `copyExifWithoutOrientation()` helper where its behavior is verified and appropriate.
- Preserve camera and capture information supported by the implementation.
- Handle GPS data according to the user's preserve setting.
- Do not retain a stale Orientation tag that could rotate already-corrected pixels a second time.

The final stored Orientation should be absent or normalized to 1 when the pixels have already been normalized.

Do not blindly combine `preserveExif: true` with `copyExifWithoutOrientation()` without inspecting the library implementation and confirming there is no duplicate or incorrect metadata behavior.

### Orientation testing

Test photographs with EXIF Orientation values:

1, 2, 3, 4, 5, 6, 7 and 8.

Verify that:

- All images display correctly before compression.
- All output images display correctly after compression.
- Landscape images remain landscape.
- Portrait images remain portrait.
- Mirrored images are handled correctly.
- Metadata removal does not change visual orientation.
- Metadata preservation does not cause double rotation.

Test on Chrome, Firefox and Safari, including mobile Safari where available.

Create automated tests for metadata helpers and orientation processing wherever possible.

Also document any browser-specific behavior that requires manual testing.

This feature is not complete until the orientation tests pass.

---

# 9. BULK IMAGE PROCESSING

Bulk processing must be optimized.

Do not immediately process every selected image simultaneously.

Implement a controlled queue.

### Queue requirements

- Add multiple images.
- Show the number of pending images.
- Show completed images.
- Show failed images.
- Process one image at a time initially.
- Consider carefully tested concurrency of two images on capable devices.
- Allow the user to cancel processing.
- Allow individual retry.
- Continue processing after an individual file fails.
- Provide an overall progress indicator.
- Provide per-image progress when available.
- Support removing individual files.
- Support clearing the entire queue.

Do not use unbounded Promise.all() for hundreds of images.

### Memory management

This is essential.

- Avoid converting every image to Base64.
- Prefer Blob URLs for previews.
- Revoke object URLs when no longer needed.
- Close ImageBitmap instances after processing.
- Release unnecessary image buffers.
- Do not keep all full-size decoded images in React state.
- Avoid rendering hundreds of large previews simultaneously.
- Lazy-load image previews.
- Generate ZIP downloads only when requested.
- Release temporary resources after download.

Use Web Workers for computationally expensive operations where supported.

If a browser requires main-thread fallback, handle it gracefully and keep the user informed.

Never promise zero lag on every device.

---

# 10. FILE VALIDATION AND ERROR HANDLING

Validate files before processing.

Check:

- Actual image decodability.
- File MIME type.
- File extension.
- File size.
- Image dimensions.
- Supported input format.
- Corrupt or invalid files.

Do not trust the file extension alone.

Avoid imposing arbitrary daily quotas, image-count restrictions or artificial file-size limits.

However, implement capability checks and warnings where files may exceed the practical limits of the user's browser or device.

Error messages must be understandable to ordinary users.

Examples:

- Unsupported image format.
- Image could not be decoded.
- Processing failed.
- Browser memory may be insufficient.
- Processing cancelled.
- Metadata preservation is unavailable for this output format.

One failed image must not terminate the entire bulk queue.

---

# 11. SECURITY AND PRIVACY

All image processing must happen locally.

Never send original or processed image files to:

- External APIs.
- Cloud image services.
- Your own server.
- Analytics providers.
- Third-party storage.

Do not transmit image filenames, image metadata or GPS information for analytics.

Do not add external image-processing services as hidden fallbacks.

Be transparent about browser processing and metadata behavior.

---

# 12. FILE STRUCTURE

Follow the modular architecture described in ROADMAP.md.

Keep responsibilities separate:

- `app/` — routes and SEO pages.
- `components/` — reusable UI.
- `components/tools/` — tool-specific UI.
- `hooks/` — reusable React hooks.
- `lib/` — image utilities and processing logic.
- `workers/` — background processing.
- `public/` — static assets and required self-hosted worker scripts.

Do not put all application logic in one component.

Separate UI, validation, processing, queue management and downloads.

Create a project-level `AGENTS.md` describing the architecture, development commands, coding conventions, no-backend rule, SEO standards and testing requirements.

Use it to retain project instructions between Codex sessions.

---

# 13. TESTING AND QUALITY ASSURANCE

Do not consider a feature complete merely because the interface looks correct.

Test actual image processing.

### Required tests for Phase 1

- Project installs successfully.
- Development server starts.
- Production build succeeds.
- Static export works.
- All published routes load.
- SEO metadata is present in generated HTML.
- Canonical URLs are correct.
- Sitemap and robots files work.
- Internal links work.
- Mobile layout works.

### Required tests for Phase 2

- Single JPG compression.
- Single PNG compression.
- Single WebP compression.
- Bulk upload.
- Bulk queue.
- Image progress.
- Cancellation.
- Retry.
- Failed file handling.
- Original versus compressed size calculation.
- Download integrity.
- ZIP download.
- Metadata toggle OFF.
- Metadata toggle ON.
- EXIF orientation values 1–8.
- Portrait and landscape photographs.
- Memory cleanup.
- Mobile browser behavior.

Use appropriate unit tests and browser-level tests.

Playwright is recommended for end-to-end browser testing. Use a suitable JavaScript testing framework for utilities and image-processing logic.

Do not claim tests passed unless you actually ran them.

---

# 14. CODING STANDARDS

Follow these rules throughout development:

1. Use clean, readable JavaScript.
2. Use meaningful names.
3. Keep components small and reusable.
4. Separate UI and business logic.
5. Avoid unnecessary dependencies.
6. Avoid duplicated code.
7. Add error handling for asynchronous operations.
8. Handle worker errors and cancellation.
9. Clean up resources.
10. Keep accessibility in mind.
11. Do not introduce unnecessary client-side JavaScript.
12. Never hardcode unsupported format claims.
13. Never use fake processing results.
14. Never create non-functional buttons.
15. Do not use placeholder progress bars pretending to process images.
16. Never compromise orientation correctness for compression speed.
17. Do not sacrifice SEO rendering for interactive functionality.

When you discover a technical problem, investigate it rather than hiding it.

Do not silently downgrade a feature to a non-working implementation.

---

# 15. HOW YOU SHOULD WORK

Work autonomously and follow the roadmap.

### First

Inspect the existing directory.

Read `ROADMAP.md` and any existing `AGENTS.md`.

Check the existing package configuration and source code before making changes.

Do not overwrite existing work without understanding it.

### Second

Prepare a short implementation plan.

Identify any conflicts between the roadmap and existing project files.

### Third

Start implementing Phase 1.

Do not just explain what needs to be done. Actually create and modify the necessary project files.

### Fourth

Run the relevant tests and production build.

Fix errors before moving to Phase 2.

### Fifth

Implement Phase 2.

Build a complete working Image Compressor with single and bulk processing, correct orientation handling, the metadata toggle and all required functionality.

### Sixth

Perform real testing.

Do not declare completion based only on a successful compilation.

### Final stopping point

After Phase 1 and Phase 2 are complete:

STOP.

Do not start the Resizer or Converter engines.

Provide a final development report with:

- Files created.
- Files modified.
- Dependencies installed.
- Architecture implemented.
- SEO work completed.
- Compressor functionality completed.
- Metadata handling details.
- EXIF orientation test results.
- Browser compatibility findings.
- Production build results.
- Tests that passed.
- Tests that could not be run.
- Known limitations.
- Exact next steps for Phase 3.

Be honest about anything unfinished.

---

# FINAL PRODUCT VISION

ImageX should become a reliable, professional and genuinely useful online image toolkit.

The most important priorities are:

1. Image quality.
2. Correct image orientation.
3. Metadata control.
4. Excellent browser performance.
5. Memory-efficient bulk processing.
6. User privacy.
7. Simple user experience.
8. Strong technical SEO.
9. Clean and maintainable code.
10. Reliable functionality across browsers.

Build it carefully, test it thoroughly and follow the four-phase roadmap.
