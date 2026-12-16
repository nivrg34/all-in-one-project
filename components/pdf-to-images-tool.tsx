"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { Button } from "@/components/tool-controls";
import { CalculatorPanel } from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import {
  getOperationSizeError,
  MAX_OPERATION_SIZE_LABEL,
} from "@/lib/file-limits";

type ImageOutput = {
  name: string;
  url: string;
  size: number;
};

const MAX_PAGES = 100;
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024;
const MAX_PAGE_DIMENSION = 2_048;

function isPdf(file: File): boolean {
  return (
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
}

function baseName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, "") || "document";
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PdfToImagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [outputs, setOutputs] = useState<ImageOutput[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState({ complete: 0, total: 0 });
  const outputUrlsRef = useRef<string[]>([]);
  const loadingTaskRef = useRef<{ destroy: () => Promise<void> } | null>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const cancelledRef = useRef(false);
  const requestIdRef = useRef(0);

  useEffect(
    () => () => {
      requestIdRef.current += 1;
      renderTaskRef.current?.cancel();
      if (loadingTaskRef.current) void loadingTaskRef.current.destroy();
      for (const url of outputUrlsRef.current) URL.revokeObjectURL(url);
    },
    [],
  );

  function clearOutputs() {
    for (const url of outputUrlsRef.current) URL.revokeObjectURL(url);
    outputUrlsRef.current = [];
    setOutputs([]);
  }

  function selectFile(selected: File | undefined) {
    if (!selected) return;
    const validationError = !isPdf(selected)
      ? `"${selected.name}" is not a PDF file.`
      : getOperationSizeError([selected]);
    setFile(selected);
    setError(validationError ?? "");
    setStatus("");
    setProgress({ complete: 0, total: 0 });
    clearOutputs();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (!isProcessing) selectFile(event.dataTransfer.files.item(0) ?? undefined);
  }

  async function convert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Choose a PDF file before converting.");
      return;
    }
    if (!isPdf(file)) {
      setError(`"${file.name}" is not a PDF file.`);
      return;
    }
    const sizeError = getOperationSizeError([file]);
    if (sizeError) {
      setError(sizeError);
      return;
    }

    clearOutputs();
    setError("");
    setStatus("Opening the PDF...");
    setProgress({ complete: 0, total: 0 });
    setIsProcessing(true);
    cancelledRef.current = false;
    const requestId = ++requestIdRef.current;
    const createdUrls: string[] = [];
    let keepCreatedUrls = false;

    try {
      const pdfjs = await import("pdfjs-dist");
      if (cancelledRef.current || requestIdRef.current !== requestId) return;
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "../node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(await file.arrayBuffer()),
      });
      loadingTaskRef.current = loadingTask;
      const pdf = await loadingTask.promise;
      if (pdf.numPages > MAX_PAGES) {
        throw new Error(`This PDF has more than ${MAX_PAGES} pages. Choose a smaller PDF.`);
      }

      const results: ImageOutput[] = [];
      let totalBytes = 0;
      setProgress({ complete: 0, total: pdf.numPages });
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        if (cancelledRef.current || requestIdRef.current !== requestId) return;
        const page = await pdf.getPage(pageNumber);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(
          1.5,
          MAX_PAGE_DIMENSION / baseViewport.width,
          MAX_PAGE_DIMENSION / baseViewport.height,
        );
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) {
          throw new Error("Your browser could not prepare a page image.");
        }

        const renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport,
        });
        renderTaskRef.current = renderTask;
        await renderTask.promise;
        renderTaskRef.current = null;
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((imageBlob) => {
            if (imageBlob) resolve(imageBlob);
            else reject(new Error(`Could not create an image for page ${pageNumber}.`));
          }, "image/png");
        });
        canvas.width = 0;
        canvas.height = 0;
        totalBytes += blob.size;
        if (totalBytes > MAX_OUTPUT_BYTES) {
          throw new Error("The generated images exceed 100 MB. Try a shorter or smaller PDF.");
        }
        if (cancelledRef.current || requestIdRef.current !== requestId) return;

        const name = `${baseName(file.name)}-page-${String(pageNumber).padStart(3, "0")}.png`;
        const url = URL.createObjectURL(blob);
        createdUrls.push(url);
        results.push({ name, url, size: blob.size });
        setProgress({ complete: pageNumber, total: pdf.numPages });
        setStatus(`Rendering page ${pageNumber} of ${pdf.numPages}...`);
        page.cleanup();
      }

      if (cancelledRef.current || requestIdRef.current !== requestId) return;
      outputUrlsRef.current = createdUrls;
      keepCreatedUrls = true;
      setOutputs(results);
      setStatus(`${results.length} PNG ${results.length === 1 ? "image is" : "images are"} ready to download.`);
    } catch (caught) {
      if (!cancelledRef.current && requestIdRef.current === requestId) {
        setStatus("");
        setError(
          caught instanceof Error
            ? `Could not convert this PDF: ${caught.message}`
            : "Could not convert this PDF. Check that it is valid and try again.",
        );
      }
    } finally {
      if (!keepCreatedUrls) {
        for (const url of createdUrls) URL.revokeObjectURL(url);
      }
      renderTaskRef.current = null;
      const loadingTask = loadingTaskRef.current;
      loadingTaskRef.current = null;
      if (loadingTask) void loadingTask.destroy();
      if (requestIdRef.current === requestId) {
        setIsProcessing(false);
      }
    }
  }

  function cancelProcessing() {
    cancelledRef.current = true;
    requestIdRef.current += 1;
    renderTaskRef.current?.cancel();
    renderTaskRef.current = null;
    const loadingTask = loadingTaskRef.current;
    loadingTaskRef.current = null;
    if (loadingTask) void loadingTask.destroy();
    setIsProcessing(false);
    setStatus("Conversion cancelled. Your original PDF is unchanged.");
  }

  const emptyDescription = file
    ? "Convert each PDF page into a downloadable PNG image."
    : "Choose a PDF to render its pages as PNG images.";

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={convert}>
          <div>
            <h2 className="font-semibold text-slate-950">Choose a PDF file</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Files stay on this device. Pages are rendered in your browser and
              nothing is uploaded. Maximum file size: {MAX_OPERATION_SIZE_LABEL}.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Up to {MAX_PAGES} pages; each image is capped at {MAX_PAGE_DIMENSION} pixels per side.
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
              Drop your PDF here or choose from your device
            </p>
            <input
              accept="application/pdf,.pdf"
              aria-label="Choose a PDF file"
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
              aria-label="PDF rendering progress"
              className="h-2 w-full accent-indigo-600"
              max={progress.total}
              value={progress.complete}
            />
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button disabled={!file || isProcessing} type="submit">
              {isProcessing ? "Converting..." : "Convert to PNG"}
            </Button>
            {isProcessing ? (
              <Button onClick={cancelProcessing} variant="secondary">
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </CalculatorPanel>

      <ResultCard
        copyText={
          outputs.length
            ? outputs
                .map((output) => `${output.name} — ${formatFileSize(output.size)}`)
                .join("\n")
            : undefined
        }
        description={outputs.length ? `${outputs.length} PNG images are ready.` : emptyDescription}
        emptyState={emptyDescription}
        title={outputs.length ? "Images ready" : "Your result"}
      >
        {outputs.length > 0 ? (
          <ul className="space-y-3">
            {outputs.map((output, index) => (
              <li
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3"
                key={output.name}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-800">
                    Page {index + 1}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatFileSize(output.size)}
                  </span>
                </span>
                <a
                  className="inline-flex min-h-touch items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  download={output.name}
                  href={output.url}
                >
                  Download PNG
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </ResultCard>
    </div>
  );
}
