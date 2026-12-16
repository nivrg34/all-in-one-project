import {
  compressPdfFile,
  imagesToPdf,
  mergePdfFiles,
  splitPdfFile,
  type PdfOutput,
} from "../lib/pdf-tools";

type PdfToolMode = "merge" | "split" | "images" | "compress";

type PdfWorkerRequest = {
  id: number;
  mode: PdfToolMode;
  files: File[];
  pagesPerFile: number;
};

type PdfWorkerResponse =
  | { id: number; type: "progress"; message: string }
  | { id: number; type: "success"; outputs: PdfOutput[] }
  | { id: number; type: "failure"; error: string };

type PdfWorkerScope = {
  addEventListener(
    type: "message",
    listener: (event: MessageEvent<PdfWorkerRequest>) => void,
  ): void;
  postMessage(message: PdfWorkerResponse): void;
};

const workerScope = globalThis as unknown as PdfWorkerScope;

workerScope.addEventListener("message", async ({ data }) => {
  const { id, mode, files, pagesPerFile } = data;
  workerScope.postMessage({
    id,
    type: "progress",
    message: "Processing your files in a background worker...",
  });

  try {
    const outputs =
      mode === "merge"
        ? [await mergePdfFiles(files)]
        : mode === "split"
          ? await splitPdfFile(files[0], pagesPerFile)
          : mode === "images"
            ? [await imagesToPdf(files)]
            : [await compressPdfFile(files[0])];
    workerScope.postMessage({ id, type: "success", outputs });
  } catch (caught) {
    workerScope.postMessage({
      id,
      type: "failure",
      error:
        caught instanceof Error
          ? caught.message
          : "The PDF operation failed. Try another file.",
    });
  }
});
