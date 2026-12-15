"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  CalculatorPanel,
  CalculatorSelect,
} from "@/components/calculator-fields";
import { Button, FileDropBox } from "@/components/tool-controls";
import { ResultCard } from "@/components/result-card";

export type ImageToolMode = "compress" | "resize" | "convert" | "passport";
type OutputFormat = "image/jpeg" | "image/png" | "image/webp";
type PassportSize = "35x45" | "2x2";

type WorkerSuccess = {
  id: number;
  ok: true;
  blob: Blob;
  sourceWidth: number;
  sourceHeight: number;
  outputWidth: number;
  outputHeight: number;
  outputFormat: OutputFormat;
};

type WorkerFailure = {
  id: number;
  ok: false;
  error: string;
};

type WorkerResponse = WorkerSuccess | WorkerFailure;

type ProcessedImage = WorkerSuccess & {
  url: string;
};

const formatOptions: { value: OutputFormat; label: string }[] = [
  { value: "image/webp", label: "WebP" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/png", label: "PNG" },
];

const passportSizes: {
  value: PassportSize;
  label: string;
  width: number;
  height: number;
}[] = [
  {
    value: "35x45",
    label: "35 x 45 mm (413 x 531 px)",
    width: 413,
    height: 531,
  },
  {
    value: "2x2",
    label: "2 x 2 inches (600 x 600 px)",
    width: 600,
    height: 600,
  },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isWorkerResponse(value: unknown): value is WorkerResponse {
  if (
    !value ||
    typeof value !== "object" ||
    !("id" in value) ||
    typeof value.id !== "number"
  ) {
    return false;
  }
  if (!("ok" in value) || typeof value.ok !== "boolean") return false;
  if (value.ok === false) {
    return "error" in value && typeof value.error === "string";
  }
  return (
    "blob" in value &&
    value.blob instanceof Blob &&
    "sourceWidth" in value &&
    typeof value.sourceWidth === "number" &&
    "sourceHeight" in value &&
    typeof value.sourceHeight === "number" &&
    "outputWidth" in value &&
    typeof value.outputWidth === "number" &&
    "outputHeight" in value &&
    typeof value.outputHeight === "number" &&
    "outputFormat" in value &&
    (value.outputFormat === "image/jpeg" ||
      value.outputFormat === "image/png" ||
      value.outputFormat === "image/webp")
  );
}

function outputExtension(format: OutputFormat): string {
  return format === "image/jpeg" ? "jpg" : format.slice("image/".length);
}

export function ImageProcessor({ mode }: { mode: ImageToolMode }) {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<OutputFormat>(() =>
    mode === "passport" ? "image/jpeg" : "image/webp",
  );
  const [quality, setQuality] = useState(85);
  const [maxWidth, setMaxWidth] = useState("1600");
  const [maxHeight, setMaxHeight] = useState("1600");
  const [passportSize, setPassportSize] = useState<PassportSize>("35x45");
  const [focalX, setFocalX] = useState(50);
  const [focalY, setFocalY] = useState(50);
  const [processed, setProcessed] = useState<ProcessedImage | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const processedUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
      if (processedUrlRef.current) {
        URL.revokeObjectURL(processedUrlRef.current);
      }
    },
    [],
  );

  function clearProcessed() {
    if (processedUrlRef.current) {
      URL.revokeObjectURL(processedUrlRef.current);
      processedUrlRef.current = null;
    }
    setProcessed(null);
  }

  function selectFile(nextFile: File) {
    requestIdRef.current += 1;
    workerRef.current?.terminate();
    workerRef.current = null;
    clearProcessed();
    setFile(nextFile);
    setIsProcessing(false);
    setError("");
    setStatus("");
  }

  function handleWorkerMessage(event: MessageEvent<unknown>) {
    if (!isWorkerResponse(event.data)) {
      setIsProcessing(false);
      setError("The image worker returned an invalid response.");
      return;
    }
    if (event.data.id !== requestIdRef.current) return;

    setIsProcessing(false);
    if (!event.data.ok) {
      setError(event.data.error);
      return;
    }

    clearProcessed();
    const url = URL.createObjectURL(event.data.blob);
    processedUrlRef.current = url;
    setProcessed({ ...event.data, url });
    setError("");
    setStatus("Image processed. Compare the sizes and download the result.");
  }

  function getWorker(): Worker {
    if (workerRef.current) return workerRef.current;
    const worker = new Worker("/image-processing.worker.js");
    worker.onmessage = handleWorkerMessage;
    worker.onerror = (event) => {
      event.preventDefault();
      setIsProcessing(false);
      setError(
        event.message
          ? `Image worker failed: ${event.message}`
          : "Image worker failed. Try another image or browser.",
      );
      worker.terminate();
      workerRef.current = null;
    };
    worker.onmessageerror = () => {
      setIsProcessing(false);
      setError("The image worker could not read its response.");
      worker.terminate();
      workerRef.current = null;
    };
    workerRef.current = worker;
    return worker;
  }

  function processImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Choose an image before processing.");
      return;
    }
    const id = requestIdRef.current + 1;
    requestIdRef.current = id;
    clearProcessed();
    setIsProcessing(true);
    setError("");
    setStatus("Processing in a background worker...");

    const passportPreset = passportSizes.find(
      (preset) => preset.value === passportSize,
    );
    try {
      getWorker().postMessage({
        id,
        file,
        operation: mode,
        format,
        quality: quality / 100,
        maxWidth: Number(maxWidth),
        maxHeight: Number(maxHeight),
        outputWidth: passportPreset?.width,
        outputHeight: passportPreset?.height,
        focalX,
        focalY,
      });
    } catch (caught) {
      setIsProcessing(false);
      setStatus("");
      setError(
        caught instanceof Error
          ? `Could not start image processing: ${caught.message}`
          : "Could not start image processing.",
      );
    }
  }

  const pageTitle =
    mode === "compress"
      ? "Compress image"
      : mode === "resize"
        ? "Resize image"
        : mode === "convert"
          ? "Convert image format"
          : "Passport-size crop";
  const selectedPassportSize = passportSizes.find(
    (preset) => preset.value === passportSize,
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={processImage}>
          <div>
            <h2 className="font-semibold text-slate-950">Choose an image</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Files stay on this device. Processing runs in a Web Worker; images
              over 64 megapixels are rejected to protect browser memory.
            </p>
          </div>
          <FileDropBox accept="image/*" onFileSelect={selectFile} />
          {file ? (
            <p className="truncate text-sm text-slate-600">
              Selected: <span className="font-medium">{file.name}</span> (
              {formatFileSize(file.size)})
            </p>
          ) : null}

          {mode === "resize" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Maximum width (px)
                <input
                  className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  max={16000}
                  min={1}
                  onChange={(event) => setMaxWidth(event.currentTarget.value)}
                  required
                  type="number"
                  value={maxWidth}
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Maximum height (px)
                <input
                  className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  max={16000}
                  min={1}
                  onChange={(event) => setMaxHeight(event.currentTarget.value)}
                  required
                  type="number"
                  value={maxHeight}
                />
              </label>
            </div>
          ) : null}

          {mode === "passport" ? (
            <div className="space-y-4">
              <CalculatorSelect
                id="passport-size"
                label="Photo size"
                onChange={setPassportSize}
                options={passportSizes}
                value={passportSize}
              />
              <p className="text-sm leading-6 text-slate-500">
                Adjust the crop window to position the subject. Face detection
                is not performed.
              </p>
              <label className="block text-sm font-medium text-slate-700">
                Horizontal crop position: {focalX}%
                <input
                  className="mt-2 block w-full accent-indigo-600"
                  max={100}
                  min={0}
                  onChange={(event) => setFocalX(Number(event.currentTarget.value))}
                  type="range"
                  value={focalX}
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Vertical crop position: {focalY}%
                <input
                  className="mt-2 block w-full accent-indigo-600"
                  max={100}
                  min={0}
                  onChange={(event) => setFocalY(Number(event.currentTarget.value))}
                  type="range"
                  value={focalY}
                />
              </label>
            </div>
          ) : null}

          {mode !== "passport" ? (
            <CalculatorSelect
              id="image-format"
              label="Output format"
              onChange={setFormat}
              options={
                mode === "compress"
                  ? formatOptions.filter((option) => option.value !== "image/png")
                  : formatOptions
              }
              value={format}
            />
          ) : null}

          {format !== "image/png" ? (
            <label className="block text-sm font-medium text-slate-700">
              Quality: {quality}%
              <input
                className="mt-2 block w-full accent-indigo-600"
                max={100}
                min={10}
                onChange={(event) => setQuality(Number(event.currentTarget.value))}
                type="range"
                value={quality}
              />
            </label>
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
          <Button disabled={!file || isProcessing} type="submit">
            {isProcessing ? "Processing..." : pageTitle}
          </Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        description={
          processed
            ? `${processed.outputWidth} x ${processed.outputHeight} px, ${processed.outputFormat.replace("image/", "").toUpperCase()}`
            : "The processed image and before/after file sizes will appear here."
        }
        title={processed ? "Processed image" : "Your result"}
      >
        {processed && file ? (
          <div className="space-y-4">
            <Image
              alt={`${pageTitle} result`}
              className="mx-auto max-h-80 max-w-full rounded-lg border border-slate-200 object-contain"
              height={processed.outputHeight}
              unoptimized
              src={processed.url}
              width={processed.outputWidth}
            />
            <dl className="divide-y divide-slate-100 rounded-xl border border-slate-100 px-4">
              <div className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-slate-500">Before</dt>
                <dd className="font-medium text-slate-800">
                  {formatFileSize(file.size)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-slate-500">After</dt>
                <dd className="font-medium text-slate-800">
                  {formatFileSize(processed.blob.size)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-slate-500">Dimensions</dt>
                <dd className="font-medium text-slate-800">
                  {processed.sourceWidth} x {processed.sourceHeight} to{" "}
                  {processed.outputWidth} x {processed.outputHeight} px
                </dd>
              </div>
            </dl>
            <a
              className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              download={`${file.name.replace(/\.[^.]+$/, "")}.${outputExtension(processed.outputFormat)}`}
              href={processed.url}
            >
              Download {outputExtension(processed.outputFormat).toUpperCase()}
            </a>
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-500">
            {mode === "passport" && selectedPassportSize
              ? `Output size: ${selectedPassportSize.width} x ${selectedPassportSize.height} pixels.`
              : "Select an image and configure the output options to begin."}
          </p>
        )}
      </ResultCard>
    </div>
  );
}
