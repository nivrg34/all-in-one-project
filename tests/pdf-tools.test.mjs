import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  compressPdfFile,
  imagesToPdf,
  mergePdfFiles,
  rotatePdfFile,
  splitPdfFile,
} from "../lib/pdf-tools.ts";

async function makePdf(name, pageSizes) {
  const document = await PDFDocument.create();
  for (const size of pageSizes) document.addPage(size);
  return new File([await document.save()], name, { type: "application/pdf" });
}

test("PDF merger combines selected files in order", async () => {
  const first = await makePdf("first.pdf", [[100, 200]]);
  const second = await makePdf("second.pdf", [
    [300, 400],
    [500, 600],
  ]);

  const merged = await mergePdfFiles([first, second]);
  const result = await PDFDocument.load(merged.bytes);

  assert.equal(merged.name, "merged.pdf");
  assert.equal(merged.pageCount, 3);
  assert.deepEqual(
    result.getPages().map((page) => [page.getWidth(), page.getHeight()]),
    [
      [100, 200],
      [300, 400],
      [500, 600],
    ],
  );
});

test("PDF splitter creates page groups and compressor preserves pages", async () => {
  const source = await makePdf("sample.pdf", [
    [100, 200],
    [300, 400],
    [500, 600],
  ]);
  const chunks = await splitPdfFile(source, 2);
  const compressed = await compressPdfFile(source);

  assert.deepEqual(
    chunks.map((chunk) => chunk.pageCount),
    [2, 1],
  );
  assert.deepEqual(
    await Promise.all(
      chunks.map(async (chunk) =>
        (await PDFDocument.load(chunk.bytes)).getPageCount(),
      ),
    ),
    [2, 1],
  );
  assert.equal(compressed.pageCount, 3);
  assert.equal(
    (await PDFDocument.load(compressed.bytes)).getPageCount(),
    3,
  );
});

test("images-to-PDF creates a PDF page from a PNG", async () => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRa4AAAAASUVORK5CYII=",
    "base64",
  );
  const image = new File([png], "pixel.png", { type: "image/png" });
  const output = await imagesToPdf([image]);
  const result = await PDFDocument.load(output.bytes);

  assert.equal(output.name, "images.pdf");
  assert.equal(output.pageCount, 1);
  assert.equal(result.getPageCount(), 1);
});

test("PDF tools report invalid PDFs and invalid split sizes clearly", async () => {
  const broken = new File(["not a PDF"], "broken.pdf", {
    type: "application/pdf",
  });

  await assert.rejects(splitPdfFile(broken, 1), /corrupted or use a feature/i);
  await assert.rejects(splitPdfFile(broken, 0), /positive whole number/i);
});

test("PDF rotator applies the selected angle to every page", async () => {
  const source = await makePdf("sample.pdf", [
    [100, 200],
    [300, 400],
  ]);
  const output = await rotatePdfFile(source, 90);
  const result = await PDFDocument.load(output.bytes);

  assert.equal(output.name, "sample-rotated.pdf");
  assert.deepEqual(
    result.getPages().map((page) => page.getRotation().angle),
    [90, 90],
  );
  await assert.rejects(rotatePdfFile(source, 45), /90, 180, or 270/i);
});
