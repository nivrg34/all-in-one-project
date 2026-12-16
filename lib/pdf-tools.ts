import { degrees, EncryptedPDFError, PDFDocument } from "pdf-lib";

export type PdfOutput = {
  name: string;
  bytes: Uint8Array;
  pageCount: number;
};

const A4_PORTRAIT = { width: 595.28, height: 841.89 };
const A4_LANDSCAPE = { width: A4_PORTRAIT.height, height: A4_PORTRAIT.width };
const IMAGE_PAGE_MARGIN = 36;

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
}

async function loadPdf(file: File): Promise<PDFDocument> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a PDF file.`);
  }

  let document: PDFDocument;
  try {
    document = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()), {
      updateMetadata: false,
    });
  } catch (error) {
    if (error instanceof EncryptedPDFError) {
      throw new Error(
        `"${file.name}" is password-protected or encrypted. pdf-lib cannot open encrypted PDFs; remove the protection in a trusted PDF app and try again.`,
      );
    }
    throw new Error(
      `Could not open "${file.name}". The PDF may be corrupted or use a feature this tool cannot read.`,
    );
  }

  if (document.getPageCount() === 0) {
    throw new Error(`"${file.name}" contains no pages.`);
  }
  return document;
}

async function savePdf(
  document: PDFDocument,
  name: string,
): Promise<PdfOutput> {
  return {
    name,
    bytes: await document.save({ useObjectStreams: true }),
    pageCount: document.getPageCount(),
  };
}

function baseName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, "") || "document";
}

export async function mergePdfFiles(files: readonly File[]): Promise<PdfOutput> {
  if (files.length < 2) {
    throw new Error("Choose at least two PDF files to merge.");
  }

  const merged = await PDFDocument.create();
  for (const file of files) {
    const source = await loadPdf(file);
    const pages = await merged.copyPages(source, source.getPageIndices());
    for (const page of pages) merged.addPage(page);
  }

  return savePdf(merged, "merged.pdf");
}

export async function splitPdfFile(
  file: File,
  pagesPerFile: number,
): Promise<PdfOutput[]> {
  if (!Number.isSafeInteger(pagesPerFile) || pagesPerFile < 1) {
    throw new RangeError("Pages per file must be a positive whole number.");
  }

  const source = await loadPdf(file);
  const sourcePageCount = source.getPageCount();
  const name = baseName(file.name);
  const outputs: PdfOutput[] = [];

  for (let firstPage = 0; firstPage < sourcePageCount; firstPage += pagesPerFile) {
    const lastPage = Math.min(firstPage + pagesPerFile, sourcePageCount);
    const chunk = await PDFDocument.create();
    const pages = await chunk.copyPages(
      source,
      Array.from({ length: lastPage - firstPage }, (_, index) => firstPage + index),
    );
    for (const page of pages) chunk.addPage(page);
    outputs.push(
      await savePdf(
        chunk,
        `${name}-pages-${firstPage + 1}-${lastPage}.pdf`,
      ),
    );
  }

  return outputs;
}

export async function imagesToPdf(files: readonly File[]): Promise<PdfOutput> {
  if (files.length === 0) {
    throw new Error("Choose at least one JPEG or PNG image.");
  }

  const document = await PDFDocument.create();
  for (const file of files) {
    const lowerName = file.name.toLowerCase();
    const isJpeg = file.type === "image/jpeg" || /\.(jpe?g)$/.test(lowerName);
    const isPng = file.type === "image/png" || lowerName.endsWith(".png");
    if (!isJpeg && !isPng) {
      throw new Error(`"${file.name}" is not a supported JPEG or PNG image.`);
    }

    let image;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      image = isJpeg
        ? await document.embedJpg(bytes)
        : await document.embedPng(bytes);
    } catch {
      throw new Error(
        `Could not read "${file.name}". Choose a valid JPEG or PNG image.`,
      );
    }

    const pageSize =
      image.width >= image.height ? A4_LANDSCAPE : A4_PORTRAIT;
    const page = document.addPage([pageSize.width, pageSize.height]);
    const availableWidth = pageSize.width - IMAGE_PAGE_MARGIN * 2;
    const availableHeight = pageSize.height - IMAGE_PAGE_MARGIN * 2;
    const scale = Math.min(
      availableWidth / image.width,
      availableHeight / image.height,
    );
    const width = image.width * scale;
    const height = image.height * scale;
    page.drawImage(image, {
      x: (pageSize.width - width) / 2,
      y: (pageSize.height - height) / 2,
      width,
      height,
    });
  }

  return savePdf(document, "images.pdf");
}

export async function compressPdfFile(file: File): Promise<PdfOutput> {
  const document = await loadPdf(file);
  return savePdf(document, `${baseName(file.name)}-compressed.pdf`);
}

export async function rotatePdfFile(
  file: File,
  rotationDegrees: number,
): Promise<PdfOutput> {
  if (![90, 180, 270].includes(rotationDegrees)) {
    throw new RangeError("Choose a rotation of 90, 180, or 270 degrees.");
  }

  const document = await loadPdf(file);
  for (const page of document.getPages()) {
    page.setRotation(
      degrees((page.getRotation().angle + rotationDegrees) % 360),
    );
  }

  return savePdf(document, `${baseName(file.name)}-rotated.pdf`);
}
