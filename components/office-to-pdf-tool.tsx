"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { Button } from "@/components/tool-controls";
import { CalculatorPanel } from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import { getOperationSizeError, MAX_OPERATION_SIZE_LABEL } from "@/lib/file-limits";
import { readXlsxWorkbook, type SpreadsheetSheet } from "@/lib/xlsx-reader";

type OfficeMode = "word" | "excel";

type PdfResult = {
  name: string;
  url: string;
  pageCount: number;
};

const MAX_PDF_PAGES = 100;
const MAX_CELL_TEXT_LENGTH = 2_000;
const ROWS_PER_PAGE = 18;
const COLUMNS_PER_PAGE = 8;
const LANDSCAPE_PAGE_WIDTH = 1122;
const LANDSCAPE_PAGE_HEIGHT = 793;

function isSupportedFile(file: File, mode: OfficeMode): boolean {
  const name = file.name.toLowerCase();
  return mode === "word" ? name.endsWith(".docx") : name.endsWith(".xlsx");
}

function fileBaseName(fileName: string): string {
  return fileName.replace(/\.(docx|xlsx)$/i, "") || "document";
}

function columnName(index: number): string {
  let number = index + 1;
  let result = "";
  while (number > 0) {
    number -= 1;
    result = String.fromCharCode(65 + (number % 26)) + result;
    number = Math.floor(number / 26);
  }
  return result;
}

function addCellStyle(cell: HTMLTableCellElement, isHeading = false) {
  cell.style.cssText = [
    "border:1px solid #cbd5e1",
    "padding:4px 6px",
    "text-align:left",
    "vertical-align:top",
    "overflow-wrap:anywhere",
    "white-space:pre-wrap",
    isHeading ? "background:#f1f5f9;font-weight:600" : "",
  ]
    .filter(Boolean)
    .join(";");
}

function createSpreadsheetPages(
  sheets: readonly SpreadsheetSheet[],
  container: HTMLElement,
): HTMLElement[] {
  const pageCount = sheets.reduce((total, sheet) => {
    const columnCount = Math.max(0, ...sheet.rows.map((row) => row.length));
    const rowPages = Math.max(1, Math.ceil(sheet.rows.length / ROWS_PER_PAGE));
    const columnPages = Math.max(
      1,
      Math.ceil(columnCount / COLUMNS_PER_PAGE),
    );
    return total + rowPages * columnPages;
  }, 0);
  if (pageCount > MAX_PDF_PAGES) {
    throw new Error(
      `This workbook would create more than ${MAX_PDF_PAGES} PDF pages. Choose a smaller workbook.`,
    );
  }

  const pages: HTMLElement[] = [];
  for (const sheet of sheets) {
    const columnCount = Math.max(0, ...sheet.rows.map((row) => row.length));
    const rowCount = Math.max(1, sheet.rows.length);
    for (let firstRow = 0; firstRow < rowCount; firstRow += ROWS_PER_PAGE) {
      const lastRow = Math.min(firstRow + ROWS_PER_PAGE, rowCount);
      for (
        let firstColumn = 0;
        firstColumn < Math.max(1, columnCount);
        firstColumn += COLUMNS_PER_PAGE
      ) {
        const lastColumn = Math.min(
          firstColumn + COLUMNS_PER_PAGE,
          columnCount,
        );
        const page = document.createElement("section");
        page.style.cssText = [
          `box-sizing:border-box;width:${LANDSCAPE_PAGE_WIDTH}px`,
          `min-height:${LANDSCAPE_PAGE_HEIGHT}px`,
          "padding:32px",
          "background:#fff",
          "color:#0f172a",
          "font-family:Arial,sans-serif",
        ].join(";");

        const title = document.createElement("h1");
        title.textContent = sheet.name;
        title.style.cssText = "margin:0 0 8px;font-size:20px;font-weight:700";
        const subtitle = document.createElement("p");
        const columnRange =
          columnCount > 0
            ? `${columnName(firstColumn)}-${columnName(lastColumn - 1)}`
            : "No columns";
        subtitle.textContent = `Rows ${firstRow + 1}-${lastRow} · Columns ${columnRange}`;
        subtitle.style.cssText = "margin:0 0 16px;font-size:12px;color:#475569";

        const table = document.createElement("table");
        table.style.cssText =
          "width:100%;border-collapse:collapse;table-layout:fixed;font-size:11px;line-height:1.3";
        const tableHead = document.createElement("thead");
        const headerRow = document.createElement("tr");
        const rowHeading = document.createElement("th");
        rowHeading.textContent = "Row";
        rowHeading.style.width = "48px";
        addCellStyle(rowHeading, true);
        headerRow.append(rowHeading);
        for (let column = firstColumn; column < lastColumn; column += 1) {
          const heading = document.createElement("th");
          heading.textContent = columnName(column);
          addCellStyle(heading, true);
          headerRow.append(heading);
        }
        tableHead.append(headerRow);
        table.append(tableHead);

        const tableBody = document.createElement("tbody");
        for (let rowIndex = firstRow; rowIndex < lastRow; rowIndex += 1) {
          const row = sheet.rows[rowIndex] ?? [];
          const tableRow = document.createElement("tr");
          const rowNumber = document.createElement("th");
          rowNumber.textContent = String(rowIndex + 1);
          addCellStyle(rowNumber, true);
          tableRow.append(rowNumber);
          for (
            let column = firstColumn;
            column < lastColumn;
            column += 1
          ) {
            const value = row[column] ?? "";
            if (value.length > MAX_CELL_TEXT_LENGTH) {
              throw new Error(
                `Worksheet "${sheet.name}" contains a cell longer than ${MAX_CELL_TEXT_LENGTH.toLocaleString()} characters.`,
              );
            }
            const cell = document.createElement("td");
            cell.textContent = value;
            addCellStyle(cell);
            tableRow.append(cell);
          }
          tableBody.append(tableRow);
        }
        table.append(tableBody);
        page.append(title, subtitle, table);
        container.append(page);
        pages.push(page);
      }
    }
  }
  return pages;
}

function createPdfUrl(bytes: Uint8Array): string {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return URL.createObjectURL(
    new Blob([buffer], { type: "application/pdf" }),
  );
}

export function OfficeToPdfTool({ mode }: { mode: OfficeMode }) {
  const [file, setFile] = useState<File | null>(null);
  const [output, setOutput] = useState<PdfResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState({ complete: 0, total: 0 });
  const renderRootRef = useRef<HTMLDivElement>(null);
  const outputUrlRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  useEffect(
    () => () => {
      requestIdRef.current += 1;
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    },
    [],
  );

  function clearOutput() {
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    outputUrlRef.current = null;
    setOutput(null);
  }

  function selectFile(selected: File | undefined) {
    if (!selected) return;
    const typeLabel = mode === "word" ? "Word .docx" : "Excel .xlsx";
    const validationError = !isSupportedFile(selected, mode)
      ? `"${selected.name}" is not a supported ${typeLabel} file.`
      : getOperationSizeError([selected]);
    setFile(selected);
    setError(validationError ?? "");
    setStatus("");
    setProgress({ complete: 0, total: 0 });
    clearOutput();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (!isProcessing) selectFile(event.dataTransfer.files.item(0) ?? undefined);
  }

  async function convert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError(`Choose ${mode === "word" ? "a Word" : "an Excel"} file first.`);
      return;
    }
    if (!isSupportedFile(file, mode)) {
      setError(
        mode === "word"
          ? "Choose a modern Word .docx file."
          : "Choose a modern Excel .xlsx file.",
      );
      return;
    }
    const sizeError = getOperationSizeError([file]);
    if (sizeError) {
      setError(sizeError);
      return;
    }

    const root = renderRootRef.current;
    if (!root) {
      setError("The conversion area is unavailable. Reload the page and try again.");
      return;
    }

    const requestId = ++requestIdRef.current;
    clearOutput();
    root.replaceChildren();
    setError("");
    setStatus(mode === "word" ? "Rendering the Word document..." : "Reading the Excel workbook...");
    setProgress({ complete: 0, total: 0 });
    setIsProcessing(true);

    try {
      let pages: HTMLElement[];
      if (mode === "word") {
        const { renderAsync } = await import("docx-preview");
        if (requestIdRef.current !== requestId) return;
        await renderAsync(await file.arrayBuffer(), root, root, {
          breakPages: true,
          ignoreLastRenderedPageBreak: false,
        });
        await document.fonts.ready;
        const images = Array.from(root.querySelectorAll("img"));
        await Promise.all(images.map((image) => image.decode()));
        pages = Array.from(root.querySelectorAll<HTMLElement>("section.docx"));
      } else {
        const workbook = await readXlsxWorkbook(
          new Uint8Array(await file.arrayBuffer()),
        );
        if (requestIdRef.current !== requestId) return;
        pages = createSpreadsheetPages(workbook, root);
      }

      if (requestIdRef.current !== requestId) return;
      if (pages.length === 0) {
        throw new Error("No printable pages were found in this document.");
      }
      if (pages.length > MAX_PDF_PAGES) {
        throw new Error(
          `This document has more than ${MAX_PDF_PAGES} pages. Choose a smaller document.`,
        );
      }

      setProgress({ complete: 0, total: pages.length });
      setStatus(`Preparing ${pages.length} PDF ${pages.length === 1 ? "page" : "pages"}...`);
      const [{ default: html2canvas }, { PDFDocument }] = await Promise.all([
        import("html2canvas"),
        import("pdf-lib"),
      ]);
      const pdf = await PDFDocument.create();
      let totalRasterBytes = 0;

      for (let index = 0; index < pages.length; index += 1) {
        if (requestIdRef.current !== requestId) return;
        const page = pages[index];
        const width = Math.max(page.scrollWidth, Math.ceil(page.getBoundingClientRect().width));
        const height = Math.max(page.scrollHeight, Math.ceil(page.getBoundingClientRect().height));
        if (width <= 0 || height <= 0 || width > 6_000 || height > 10_000) {
          throw new Error("A document page exceeds the supported rendering dimensions.");
        }
        const scale = Math.min(1.5, 3_000 / width, 3_000 / height);
        const canvas = await html2canvas(page, {
          backgroundColor: "#ffffff",
          height,
          logging: false,
          scale,
          useCORS: false,
          width,
          windowHeight: Math.max(window.innerHeight, height),
          windowWidth: Math.max(window.innerWidth, width),
        });
        const imageBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Could not encode a converted page."));
          }, "image/png");
        });
        canvas.width = 0;
        canvas.height = 0;
        totalRasterBytes += imageBlob.size;
        if (totalRasterBytes > 100 * 1024 * 1024) {
          throw new Error("The converted document is too large to safely prepare in this browser.");
        }

        const image = await pdf.embedPng(
          new Uint8Array(await imageBlob.arrayBuffer()),
        );
        const pageWidth = (width * 72) / 96;
        const pageHeight = (height * 72) / 96;
        if (pageWidth > 14_400 || pageHeight > 14_400) {
          throw new Error("A document page exceeds the supported PDF dimensions.");
        }
        const pdfPage = pdf.addPage([pageWidth, pageHeight]);
        pdfPage.drawImage(image, {
          x: 0,
          y: 0,
          width: pageWidth,
          height: pageHeight,
        });
        setProgress({ complete: index + 1, total: pages.length });
        setStatus(`Converting page ${index + 1} of ${pages.length}...`);
      }

      if (requestIdRef.current !== requestId) return;
      const bytes = await pdf.save({ useObjectStreams: true });
      const url = createPdfUrl(bytes);
      if (requestIdRef.current !== requestId) {
        URL.revokeObjectURL(url);
        return;
      }
      const name = `${fileBaseName(file.name)}.pdf`;
      outputUrlRef.current = url;
      setOutput({ name, url, pageCount: pages.length });
      setStatus("The PDF is ready to download.");
    } catch (caught) {
      if (requestIdRef.current === requestId) {
        setStatus("");
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not convert this document. Check that it is valid and try again.",
        );
      }
    } finally {
      if (requestIdRef.current === requestId) {
        setIsProcessing(false);
        setProgress({ complete: 0, total: 0 });
        root.replaceChildren();
      }
    }
  }

  const isWord = mode === "word";
  const article = isWord ? "a" : "an";
  const fileLabel = isWord ? "Word document (.docx)" : "Excel workbook (.xlsx)";
  const emptyDescription = isWord
    ? "Choose a Word document to create a PDF. Page appearance is rendered locally in your browser."
    : "Choose an Excel workbook to export its cell values as printable PDF tables.";

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <CalculatorPanel>
          <form className="space-y-5" onSubmit={convert}>
            <div>
              <h2 className="font-semibold text-slate-950">
                Choose {article} {fileLabel}
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Files stay on this device. Conversion runs in your browser and
                nothing is uploaded. Maximum file size: {MAX_OPERATION_SIZE_LABEL}.
              </p>
            </div>

            <div
              className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
                isDragging
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/50"
              }`}
              onDragEnter={(event) => {
                event.preventDefault();
                if (!isProcessing) setIsDragging(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                if (
                  event.relatedTarget instanceof Node &&
                  event.currentTarget.contains(event.relatedTarget)
                ) {
                  return;
                }
                setIsDragging(false);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
            >
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-panel text-xl text-indigo-600 shadow-sm ring-1 ring-slate-200">
                ↑
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-900">
                Drop your {isWord ? "Word document" : "Excel workbook"} here or choose from your device
              </p>
              <input
                accept={isWord
                  ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx"
                  : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,.xlsx"}
                aria-label={`Choose ${article} ${fileLabel}`}
                className="mx-auto mt-4 block min-h-touch w-full max-w-sm cursor-pointer text-left text-xs text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isProcessing}
                onChange={(event) => {
                  selectFile(event.currentTarget.files?.item(0) ?? undefined);
                  event.currentTarget.value = "";
                }}
                type="file"
              />
              {file ? (
                <p className="mt-3 truncate text-xs text-slate-600">{file.name}</p>
              ) : null}
            </div>

            <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
              {isWord
                ? "Word page layout is rendered as images in the PDF, so text in the converted PDF is not selectable. Fonts and some advanced formatting may differ from Microsoft Word."
                : "This creates printable tables from worksheet cell values. Original formatting, charts, and formula recalculation are not preserved; saved formula values are used when available."}
            </p>

            {error ? (
              <p aria-live="polite" className="text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : null}
            {status ? (
              <p aria-live="polite" className="text-sm text-slate-600">
                {status}
              </p>
            ) : null}
            {isProcessing && progress.total > 0 ? (
              <progress
                aria-label="Document conversion progress"
                className="h-2 w-full accent-indigo-600"
                max={progress.total}
                value={progress.complete}
              />
            ) : null}
            <Button disabled={!file || isProcessing} type="submit">
              {isProcessing ? "Converting..." : `Convert ${isWord ? "Word" : "Excel"} to PDF`}
            </Button>
          </form>
        </CalculatorPanel>

        <ResultCard
          copyText={output?.name}
          description={
            output
              ? `${output.pageCount} PDF ${output.pageCount === 1 ? "page is" : "pages are"} ready.`
              : emptyDescription
          }
          emptyState={emptyDescription}
          title={output ? "PDF ready" : "Your result"}
        >
          {output ? (
            <div className="space-y-4">
              <p className="break-all text-sm font-semibold text-slate-800">
                {output.name}
              </p>
              <a
                className="inline-flex min-h-touch items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                download={output.name}
                href={output.url}
              >
                Download PDF
              </a>
            </div>
          ) : null}
        </ResultCard>
      </div>
      <div
        aria-hidden="true"
        ref={renderRootRef}
        style={{
          left: "-100000px",
          pointerEvents: "none",
          position: "fixed",
          top: 0,
          zIndex: -1,
        }}
      />
    </>
  );
}
