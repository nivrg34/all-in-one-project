"use client";

import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/tool-controls";
import { CalculatorPanel } from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import { getOperationSizeError } from "@/lib/file-limits";

type ConversionMode = "text" | "visual";

type WordOutput = {
  name: string;
  bytes: Uint8Array;
  url: string;
};

function isPdf(file: File): boolean {
  return (
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.name === "PasswordException") {
    return "This PDF is password-protected. Remove its protection in a trusted PDF app and try again.";
  }
  if (error instanceof Error && /cancel/i.test(error.name)) {
    return "Conversion cancelled. Your original PDF is unchanged.";
  }
  return error instanceof Error
    ? `Could not convert this PDF: ${error.message}`
    : "Could not convert this PDF. Check that it is valid and try again.";
}

function getBaseName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, "") || "document";
}

export function PdfToWordTool() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<ConversionMode>("text");
  const [output, setOutput] = useState<WordOutput | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState({ complete: 0, total: 0 });
  const loadingTaskRef = useRef<{ destroy: () => Promise<void> } | null>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const cancelledRef = useRef(false);
  const requestIdRef = useRef(0);
  const outputUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
      renderTaskRef.current?.cancel();
      if (loadingTaskRef.current) void loadingTaskRef.current.destroy();
    };
  }, []);

  function clearOutput() {
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    outputUrlRef.current = null;
    setOutput(null);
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

    clearOutput();
    setError("");
    setStatus("Opening the PDF...");
    setProgress({ complete: 0, total: 0 });
    setIsProcessing(true);
    const requestId = ++requestIdRef.current;
    cancelledRef.current = false;

    try {
      const [pdfjs, docx] = await Promise.all([
        import("pdfjs-dist"),
        import("docx"),
      ]);
      if (cancelledRef.current || requestIdRef.current !== requestId) return;

      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "../node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const fileBytes = await file.arrayBuffer();
      if (cancelledRef.current || requestIdRef.current !== requestId) return;
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(fileBytes),
      });
      loadingTaskRef.current = loadingTask;
      const pdf = await loadingTask.promise;
      setProgress({ complete: 0, total: pdf.numPages });

      const paragraphs: InstanceType<typeof docx.Paragraph>[] = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        if (cancelledRef.current || requestIdRef.current !== requestId) return;

        const page = await pdf.getPage(pageNumber);
        if (mode === "text") {
          const textContent = await page.getTextContent();
          const lines: string[] = [];
          let currentLine = "";
          let previousY: number | null = null;

          for (const item of textContent.items) {
            if (!("str" in item) || !("transform" in item)) continue;
            const text = item.str.trim();
            if (!text) continue;

            const y = item.transform[5];
            if (previousY !== null && Math.abs(previousY - y) > 2.5) {
              if (currentLine) lines.push(currentLine);
              currentLine = text;
            } else {
              currentLine = currentLine ? `${currentLine} ${text}` : text;
            }
            previousY = y;
          }
          if (currentLine) lines.push(currentLine);

          paragraphs.push(
            new docx.Paragraph({
              children: [
                new docx.TextRun({ text: `Page ${pageNumber}`, bold: true }),
              ],
              spacing: { after: 160 },
            }),
          );
          if (lines.length === 0) {
            paragraphs.push(
              new docx.Paragraph({
                children: [
                  new docx.TextRun(
                    "No selectable text found on this page. Scanned pages require OCR, which this tool does not include.",
                  ),
                ],
              }),
            );
          } else {
            for (const line of lines) {
              paragraphs.push(
                new docx.Paragraph({ children: [new docx.TextRun(line)] }),
              );
            }
          }
        } else {
          const pageViewport = page.getViewport({ scale: 1 });
          const renderScale = Math.min(
            1.5,
            1800 / pageViewport.height,
            1600 / pageViewport.width,
          );
          const viewport = page.getViewport({ scale: renderScale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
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
          const imageBlob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((blob) => {
              if (blob) resolve(blob);
              else reject(new Error("Could not encode a PDF page image."));
            }, "image/png");
          });
          canvas.width = 0;
          canvas.height = 0;

          const fit = Math.min(624 / viewport.width, 864 / viewport.height);
          paragraphs.push(
            new docx.Paragraph({
              alignment: docx.AlignmentType.CENTER,
              children: [
                new docx.ImageRun({
                  data: new Uint8Array(await imageBlob.arrayBuffer()),
                  type: "png",
                  transformation: {
                    width: Math.round(viewport.width * fit),
                    height: Math.round(viewport.height * fit),
                  },
                }),
              ],
            }),
          );
        }

        if (pageNumber < pdf.numPages) {
          paragraphs.push(
            new docx.Paragraph({ children: [new docx.PageBreak()] }),
          );
        }
        setProgress({ complete: pageNumber, total: pdf.numPages });
        setStatus(`Converting page ${pageNumber} of ${pdf.numPages}...`);
      }

      if (cancelledRef.current || requestIdRef.current !== requestId) return;
      const wordDocument = new docx.Document({
        sections: [{ children: paragraphs }],
      });
      const blob = await docx.Packer.toBlob(wordDocument);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const name = `${getBaseName(file.name)}.docx`;
      const buffer = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(buffer).set(bytes);
      const url = URL.createObjectURL(
        new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }),
      );
      if (cancelledRef.current || requestIdRef.current !== requestId) {
        URL.revokeObjectURL(url);
        return;
      }
      outputUrlRef.current = url;
      setOutput({ name, bytes, url });
      setStatus("Word document is ready to download.");
    } catch (caught) {
      if (!cancelledRef.current && requestIdRef.current === requestId) {
        setStatus("");
        setError(getErrorMessage(caught));
      }
    } finally {
      if (requestIdRef.current === requestId) {
        renderTaskRef.current = null;
        if (loadingTaskRef.current) {
          void loadingTaskRef.current.destroy();
        }
        loadingTaskRef.current = null;
        setIsProcessing(false);
      }
    }
  }

  function cancelProcessing() {
    cancelledRef.current = true;
    requestIdRef.current += 1;
    renderTaskRef.current?.cancel();
    const loadingTask = loadingTaskRef.current;
    loadingTaskRef.current = null;
    renderTaskRef.current = null;
    if (loadingTask) void loadingTask.destroy();
    setIsProcessing(false);
    setStatus("Conversion cancelled. Your original PDF is unchanged.");
  }

  const emptyDescription = file
    ? "Choose a conversion mode and convert this PDF to create a Word document."
    : "Choose a PDF to create an editable text document or a visual page copy.";

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={convert}>
          <div>
            <h2 className="font-semibold text-slate-950">Choose a PDF file</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Files stay on this device. Conversion runs in your browser and
              nothing is uploaded. Maximum file size: 50 MB.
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

          <fieldset className="space-y-3" disabled={isProcessing}>
            <legend className="text-sm font-semibold text-slate-800">
              Choose how to convert
            </legend>
            <label className="flex cursor-pointer gap-3 rounded-xl border border-line p-4 text-sm leading-6">
              <input
                checked={mode === "text"}
                className="mt-1 accent-indigo-600"
                name="conversion-mode"
                onChange={() => {
                  setMode("text");
                  clearOutput();
                }}
                type="radio"
                value="text"
              />
              <span>
                <span className="block font-semibold text-slate-900">
                  Editable text
                </span>
                <span className="text-slate-600">
                  Extract selectable text into Word. Layout and images may not
                  be preserved; scanned pages need OCR.
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer gap-3 rounded-xl border border-line p-4 text-sm leading-6">
              <input
                checked={mode === "visual"}
                className="mt-1 accent-indigo-600"
                name="conversion-mode"
                onChange={() => {
                  setMode("visual");
                  clearOutput();
                }}
                type="radio"
                value="visual"
              />
              <span>
                <span className="block font-semibold text-slate-900">
                  Preserve page appearance
                </span>
                <span className="text-slate-600">
                  Put each PDF page into Word as an image. The appearance is
                  preserved, but page text is not editable.
                </span>
              </span>
            </label>
          </fieldset>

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
              aria-label="PDF conversion progress"
              className="h-2 w-full accent-indigo-600"
              max={progress.total}
              value={progress.complete}
            />
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button disabled={!file || isProcessing} type="submit">
              {isProcessing ? "Converting..." : "Convert to Word"}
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
        copyText={output?.name}
        description={output ? "Your Word document is ready." : emptyDescription}
        emptyState={emptyDescription}
        title={output ? "Word document ready" : "Your result"}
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
              Download Word document
            </a>
          </div>
        ) : null}
      </ResultCard>
    </div>
  );
}
