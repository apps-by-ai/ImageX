# ImageX project instructions

## Architecture

- `app/` contains Next.js App Router routes, server-rendered SEO content, metadata, sitemap, and robots configuration.
- `components/` contains reusable presentation components. Keep shared UI here and tool-specific UI in `components/tools/`.
- `hooks/` contains reusable client-side React hooks.
- `lib/` contains validation, browser image processing, queue, metadata, and download utilities. Keep these concerns out of page components.
- `workers/` contains dedicated processing workers and their message protocols.
- `public/` contains static assets and any self-hosted worker assets needed by the static build.

## Development commands

- `npm run dev` starts the local development server.
- `npm run build` creates the static export in `out/`.
- `npm test` runs the image validation and EXIF regression tests.
- `npm run lint` runs the configured lint command when available.

## Coding conventions

- Use readable JavaScript and JSX; do not introduce TypeScript without an explicit project decision.
- Prefer small, reusable components and keep business logic separate from UI.
- Keep SEO copy in Server Components. Use Client Components only for interactive behavior.
- Follow accessible HTML semantics, keyboard focus states, and responsive layouts.
- Add dependencies only when they serve a concrete need; verify compatibility and licensing first.

## Product constraints

- Image processing runs entirely in the user's browser. Do not add API routes, server actions, backend services, databases, uploads, analytics of image data, or remote image-processing fallbacks.
- Do not claim that an unfinished tool is available. Only completed tool pages belong in prominent navigation and the public sitemap.
- Be accurate about supported formats, browser behavior, metadata preservation, and device limits.
- Release object URLs, image bitmaps, and other temporary image resources when finished with them.

## SEO and static output

- Preserve `output: "export"` and build pages that work as static files.
- Give every public page a unique title, description, canonical URL, Open Graph metadata, one descriptive H1, useful crawlable content, and relevant internal links.
- Keep `sitemap.xml` limited to public, completed pages. Keep `robots.txt` aligned with the sitemap.

## Testing and quality

- Run the relevant build and checks when a phase requests verification; report exactly what was and was not verified.
- Test real image behavior before claiming a processing feature works.
- For image processing, prioritize orientation correctness, privacy, cleanup, cancellation, and graceful failures.
