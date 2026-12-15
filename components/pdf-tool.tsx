"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { Button } from "@/components/tool-controls";
import { CalculatorPanel } from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import {
  compressPdfFile,
  imagesToPdf,
  mergePdfFiles,
  splitPdfFile,
  type PdfOutput,
} from "@/lib/pdf-tools";

export type PdfToolMode = "merge" | "split" | "images" | "compress";

type PdfToolOutput = PdfOutput & {
  url: string;
};

const actionLabels: Record<PdfToolMode, string> = {
  merge: "Merge PDFs",
  split: "Split PDF",
  images: "Create PDF",
  compress: "Re-save PDF",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createPdfUrl(bytes: Uint8Array): string {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return URL.createObjectURL(
    new Blob([buffer], { type: "application/pdf" }),
  );
}

export function PdfTool({ mode }: { mode: PdfToolMode }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pagesPerFile, setPagesPerFile] = useState("1");
  const [outputs, setOutputs] = useState<PdfToolOutput[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const outputUrlsRef = useRef<string[]>([]);
  const isMultiFile = mode === "merge" || mode === "images";
  const isImageMode = mode === "images";
  const accept = isImageMode
    ? "image/jpeg,image/png,.jpg,.jpeg,.png"
    : "application/pdf,.pdf";
  const canProcess =
    files.length > 0 && (mode !== "merge" || files.length > 1);
  const workflowStep = outputs.length > 0 ? 3 : canProcess ? 2 : 1;
  const inputSize = files.reduce((total, file) => total + file.size, 0);
  const outputSize = outputs.reduce(
    (total, output) => total + output.bytes.byteLength,
    0,
  );

  useEffect(
    () => () => {
      for (const url of outputUrlsRef.current) URL.revokeObjectURL(url);
    },
    [],
  );

  function clearOutputs() {
    for (const url of outputUrlsRef.current) URL.revokeObjectURL(url);
    outputUrlsRef.current = [];
    setOutputs([]);
  }

  function selectFiles(selectedFiles: FileList | File[]) {
    const selected = Array.from(selectedFiles);
    setFiles(isMultiFile ? selected : selected.slice(0, 1));
    clearOutputs();
    setError("");
    setStatus("");
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    selectFiles(event.dataTransfer.files);
  }

  function moveFile(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= files.length) return;
    const reordered = [...files];
    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];
    setFiles(reordered);
  }

  async function processFiles(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canProcess) {
      setError(
        mode === "merge"
          ? "Choose at least two PDF files to merge."
          : "Choose a file before continuing.",
      );
      return;
    }

    clearOutputs();
    setError("");
    setStatus("");
    setIsProcessing(true);
    try {
      const results =
        mode === "merge"
          ? [await mergePdfFiles(files)]
          : mode === "split"
            ? await splitPdfFile(files[0], Number(pagesPerFile))
            : mode === "images"
              ? [await imagesToPdf(files)]
              : [await compressPdfFile(files[0])];
      const createdUrls: string[] = [];
      let outputFiles: PdfToolOutput[];
      try {
        outputFiles = results.map((result) => {
          const url = createPdfUrl(result.bytes);
          createdUrls.push(url);
          return { ...result, url };
        });
      } catch (caught) {
        for (const url of createdUrls) URL.revokeObjectURL(url);
        throw caught;
      }
      outputUrlsRef.current = createdUrls;
      setOutputs(outputFiles);
      setStatus(
        `${outputFiles.length} PDF ${outputFiles.length === 1 ? "file is" : "files are"} ready to download.`,
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The PDF operation failed. Try another file.",
      );
    } finally {
      setIsProcessing(false);
    }
  }

  const fileLabel = isImageMode
    ? "Choose JPEG or PNG images"
    : mode === "merge"
      ? "Choose PDF files in merge order"
      : "Choose a PDF file";
  const emptyDescription =
    mode === "merge"
      ? "Choose two or more PDFs to combine them in the selected order."
      : mode === "split"
        ? "Choose a PDF to create downloadable page groups."
        : mode === "images"
          ? "Choose JPEG or PNG images to create an A4 PDF."
          : "Choose a PDF to re-save and compare its file size.";

  return (
    <div className="space-y-5">
      <ol
        aria-label="PDF workflow"
        className="grid grid-cols-3 gap-2 sm:gap-3"
      >
        {["Add files", "Review & process", "Download"].map((step, index) => {
          const stepNumber = index + 1;
          const isComplete = stepNumber < workflowStep;
          const isCurrent = stepNumber === workflowStep;
          return (
            <li
              aria-current={isCurrent ? "step" : undefined}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold sm:gap-3 sm:px-4 sm:text-sm ${
                isCurrent
                  ? "border-accent-border bg-accent-soft text-accent-link"
                  : isComplete
                    ? "border-line bg-panel text-ink"
                    : "border-line bg-panel/60 text-ink-soft"
              }`}
              key={step}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                  isCurrent || isComplete
                    ? "bg-accent text-white"
                    : "bg-panel-soft text-ink-soft"
                }`}
              >
                {isComplete ? "✓" : stepNumber}
              </span>
              <span>{step}</span>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <CalculatorPanel>
          <form className="space-y-5" onSubmit={processFiles}>
          <div>
            <h2 className="font-semibold text-slate-950">{fileLabel}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Files stay on this device. PDF processing runs in your browser
              with pdf-lib; nothing is uploaded.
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
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl text-indigo-600 shadow-sm ring-1 ring-slate-200">
              ↑
            </span>
            <p className="mt-4 text-sm font-semibold text-slate-900">
              Drop your file{isMultiFile ? "s" : ""} here or choose from your device
            </p>
            <input
              aria-label={fileLabel}
              accept={accept}
              className="mx-auto mt-4 block w-full max-w-sm cursor-pointer text-left text-xs text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#ffffff] hover:file:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isProcessing}
              multiple={isMultiFile}
              onChange={(event) => {
                if (event.currentTarget.files) {
                  selectFiles(event.currentTarget.files);
                }
                event.currentTarget.value = "";
              }}
              type="file"
            />
            <span className="mt-1 block text-xs text-slate-500">
              {isImageMode ? "JPEG or PNG" : "PDF"}
            </span>
          </div>

          {mode === "merge" && files.length === 1 ? (
            <p className="text-sm font-medium text-ink-muted">
              Add one more PDF to enable merging.
            </p>
          ) : null}

          {files.length > 0 ? (
            <ul className="space-y-2 text-sm text-slate-600">
              {files.map((file, index) => (
                <li
                  className="flex items-center justify-between gap-3"
                  key={`${file.name}-${file.size}-${index}`}
                >
                  <span className="truncate">
                    {mode === "merge" ? `${index + 1}. ` : ""}
                    {file.name}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span>{formatFileSize(file.size)}</span>
                    {mode === "merge" ? (
                      <>
                        <Button
                          aria-label={`Move ${file.name} up`}
                          className="px-2 py-1"
                          disabled={index === 0 || isProcessing}
                          onClick={() => moveFile(index, -1)}
                          variant="secondary"
                        >
                          ↑
                        </Button>
                        <Button
                          aria-label={`Move ${file.name} down`}
                          className="px-2 py-1"
                          disabled={index === files.length - 1 || isProcessing}
                          onClick={() => moveFile(index, 1)}
                          variant="secondary"
                        >
                          ↓
                        </Button>
                      </>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}

          {mode === "split" ? (
            <label className="block text-sm font-medium text-slate-700">
              Pages per output PDF
              <input
                className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                min={1}
                disabled={isProcessing}
                onChange={(event) => setPagesPerFile(event.currentTarget.value)}
                type="number"
                value={pagesPerFile}
              />
            </label>
          ) : null}

          {mode === "compress" ? (
            <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
              This re-saves PDF structure; it does not recompress embedded
              images. The result may be larger, and rewriting can invalidate
              digital signatures.
            </p>
          ) : null}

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
          <Button disabled={!canProcess || isProcessing} type="submit">
            {isProcessing ? "Working..." : actionLabels[mode]}
          </Button>
          </form>
        </CalculatorPanel>

        <ResultCard
          description={
            outputs.length > 0
              ? `${outputs.length} output ${outputs.length === 1 ? "file" : "files"} created.`
              : emptyDescription
          }
          title={outputs.length > 0 ? "PDF ready" : "Your result"}
        >
          {outputs.length > 0 ? (
            <div className="space-y-4">
              <dl className="divide-y divide-slate-100 rounded-xl border border-slate-100 px-4">
                <div className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-slate-500">Before</dt>
                  <dd className="font-medium text-slate-800">
                    {formatFileSize(inputSize)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-slate-500">After</dt>
                  <dd className="font-medium text-slate-800">
                    {formatFileSize(outputSize)}
                  </dd>
                </div>
              </dl>
              <ul className="space-y-3">
                {outputs.map((output) => (
                  <li
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                    key={output.name}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-800">
                        {output.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {output.pageCount}{" "}
                        {output.pageCount === 1 ? "page" : "pages"} ·{" "}
                        {formatFileSize(output.bytes.byteLength)}
                      </span>
                    </span>
                    <a
                      className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      download={output.name}
                      href={output.url}
                    >
                      Download
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-500">
              {emptyDescription}
            </p>
          )}
        </ResultCard>
      </div>
    </div>
  );
}
