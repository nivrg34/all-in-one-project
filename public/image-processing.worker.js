const MAX_SOURCE_PIXELS = 64_000_000;
const MAX_OUTPUT_PIXELS = 64_000_000;
const SUPPORTED_FORMATS = new Set(["image/jpeg", "image/png", "image/webp"]);

globalThis.addEventListener("message", (event) => {
  const request = event.data;
  processImage(request).then(
    (result) => {
      globalThis.postMessage({ id: request.id, ok: true, ...result });
    },
    (error) => {
      globalThis.postMessage({
        id: request.id,
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Image processing failed for an unknown reason.",
      });
    },
  );
});

async function processImage(request) {
  if (!(request.file instanceof Blob) || request.file.size === 0) {
    throw new Error("Choose a non-empty image file.");
  }
  if (!SUPPORTED_FORMATS.has(request.format)) {
    throw new Error("Choose JPEG, PNG, or WebP as the output format.");
  }
  if (!globalThis.createImageBitmap || !globalThis.OffscreenCanvas) {
    throw new Error(
      "This browser does not support image processing in a Web Worker.",
    );
  }

  let bitmap;
  let canvas;
  try {
    bitmap = await globalThis.createImageBitmap(request.file);
    const sourceWidth = bitmap.width;
    const sourceHeight = bitmap.height;
    if (
      sourceWidth < 1 ||
      sourceHeight < 1 ||
      sourceWidth * sourceHeight > MAX_SOURCE_PIXELS
    ) {
      throw new Error("Images must be no larger than 64 megapixels.");
    }

    let crop = {
      x: 0,
      y: 0,
      width: sourceWidth,
      height: sourceHeight,
    };
    if (request.operation === "passport") {
      crop = getCropRect(
        sourceWidth,
        sourceHeight,
        request.outputWidth / request.outputHeight,
        request.focalX / 100,
        request.focalY / 100,
      );
    }

    let outputWidth = crop.width;
    let outputHeight = crop.height;
    if (request.operation === "resize") {
      const maxWidth = readPositiveInteger(request.maxWidth, "Maximum width");
      const maxHeight = readPositiveInteger(
        request.maxHeight,
        "Maximum height",
      );
      const scale = Math.min(
        maxWidth / crop.width,
        maxHeight / crop.height,
        1,
      );
      outputWidth = Math.max(1, Math.round(crop.width * scale));
      outputHeight = Math.max(1, Math.round(crop.height * scale));
    } else if (request.operation === "passport") {
      outputWidth = readPositiveInteger(request.outputWidth, "Output width");
      outputHeight = readPositiveInteger(request.outputHeight, "Output height");
    }

    if (outputWidth * outputHeight > MAX_OUTPUT_PIXELS) {
      throw new Error("The requested output is larger than 64 megapixels.");
    }

    canvas = new globalThis.OffscreenCanvas(outputWidth, outputHeight);
    const context = canvas.getContext("2d", {
      alpha: request.format !== "image/jpeg",
    });
    if (!context) {
      throw new Error("The browser could not create an image processing canvas.");
    }
    if (request.format === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, outputWidth, outputHeight);
    }
    context.drawImage(
      bitmap,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      outputWidth,
      outputHeight,
    );

    const options = { type: request.format };
    if (request.format !== "image/png") {
      const quality = Number(request.quality);
      if (!Number.isFinite(quality) || quality < 0.1 || quality > 1) {
        throw new Error("Image quality must be between 10% and 100%.");
      }
      options.quality = quality;
    }
    const blob = await canvas.convertToBlob(options);
    if (blob.type !== request.format) {
      throw new Error(
        `This browser cannot encode ${request.format.replace("image/", "").toUpperCase()}.`,
      );
    }

    return {
      blob,
      sourceWidth,
      sourceHeight,
      outputWidth,
      outputHeight,
      outputFormat: blob.type,
    };
  } finally {
    bitmap?.close();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

function getCropRect(sourceWidth, sourceHeight, aspectRatio, focalX, focalY) {
  if (!Number.isFinite(aspectRatio) || aspectRatio <= 0) {
    throw new Error("Choose a valid passport photo size.");
  }
  const widthAtFullHeight = sourceHeight * aspectRatio;
  const cropWidth =
    widthAtFullHeight <= sourceWidth ? widthAtFullHeight : sourceWidth;
  const cropHeight =
    widthAtFullHeight <= sourceWidth
      ? sourceHeight
      : sourceWidth / aspectRatio;
  const maxX = sourceWidth - cropWidth;
  const maxY = sourceHeight - cropHeight;

  return {
    x: Math.round(maxX * clamp(focalX)),
    y: Math.round(maxY * clamp(focalY)),
    width: cropWidth,
    height: cropHeight,
  };
}

function clamp(value) {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0.5));
}

function readPositiveInteger(value, label) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > 16_000) {
    throw new Error(`${label} must be a whole number between 1 and 16,000.`);
  }
  return number;
}
