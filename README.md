# Next Static Starter

Next.js, TypeScript, and Tailwind CSS starter configured to export static files
to `out/`.

## Run locally

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

## Build static site

```powershell
npm run build
```

The generated site is in `out/` and can be served by any static web server.
See [DEPLOYMENT.md](./DEPLOYMENT.md) for Vercel and Cloudflare Pages setup and a
Lighthouse checklist.

## Structure

- `app/` - routes, layout, and global styles
- `components/` - shared UI components
- `lib/tools.ts` - tool registry used to populate the home page
- `lib/` - pure calculator and conversion logic
- `components/tool-page.tsx` - reusable title, tool area, guide, and FAQ layout
- `components/tool-controls.tsx` and `components/result-card.tsx` - reusable tool UI
- `components/image-processor.tsx` - client-side image tools interface
- `public/image-processing.worker.js` - off-main-thread image processing worker
- `lib/pdf-tools.ts` and `components/pdf-tool.tsx` - browser-based PDF operations

## Bikram Sambat date data

The BS to AD converter supports BS `2000-01-01` through `2090-12-30`,
corresponding to AD `1943-04-14` through `2034-04-13`. Its year-by-year
month-length table is adapted from the community-maintained
[`subeshb1/Nepali-Date` date-config.ts](https://github.com/subeshb1/Nepali-Date/blob/f14e039965ec50ebe0a5954b5eff006957238b9e/src/date-config.ts)
and cross-checked against that project's
[conversion tests](https://github.com/subeshb1/Nepali-Date/blob/f14e039965ec50ebe0a5954b5eff006957238b9e/test/nepali-date-converter.test.ts).
This is a community dataset, not an official government calendar; conversions
outside the listed range are rejected.

## Image tools

Image compression, resizing, format conversion, and passport-photo cropping run
locally in a Web Worker. Supported source images must decode in the browser and
be at most 64 megapixels. Results show original and output file sizes before
download.

## PDF tools

PDF merge, split, JPEG/PNG-to-PDF, and re-save tools run in the browser with
`pdf-lib`; files are not uploaded. Encrypted PDFs are not supported. The PDF
re-save tool only rewrites PDF structure and uses object streams. It does not
recompress embedded images, reduce scan resolution, or run OCR, so file sizes
may not decrease and can increase. Large documents can use significant browser
memory. Rewriting may invalidate digital signatures.

## Run unit tests

```powershell
npm test
```
