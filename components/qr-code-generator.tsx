"use client";

import { useRef, useState, type FormEvent } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Button } from "@/components/tool-controls";
import { CalculatorPanel } from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import { usePersistedInputs } from "@/hooks/use-persisted-inputs";

const MAX_QR_BYTES = 1400;

function isQrText(value: unknown): value is string {
  return typeof value === "string" && value.length <= 2048;
}

export function QrCodeGenerator() {
  const [text, setText] = usePersistedInputs("qr-code-generator", "", isQrText);
  const [generatedValue, setGeneratedValue] = useState("");
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  function reset() {
    setText("");
    setGeneratedValue("");
    setError("");
  }

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) {
      setError("Enter text or a link to encode.");
      setGeneratedValue("");
      return;
    }
    if (new TextEncoder().encode(text).length > MAX_QR_BYTES) {
      setError(`Keep the content to ${MAX_QR_BYTES} UTF-8 bytes or less.`);
      setGeneratedValue("");
      return;
    }

    setError("");
    setGeneratedValue(text);
  }

  function downloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) {
      setError("Generate a QR code before downloading it.");
      return;
    }
    const downloadLink = document.createElement("a");
    downloadLink.download = "qr-code.png";
    downloadLink.href = canvas.toDataURL("image/png");
    downloadLink.click();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={generate}>
          <label
            className="block text-sm font-medium text-slate-700"
            htmlFor="qr-content"
          >
            Text or link
            <textarea
              className="mt-2 block min-h-36 w-full resize-y rounded-lg border border-slate-300 bg-panel px-3 py-2.5 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              id="qr-content"
              maxLength={2048}
              onChange={(event) => {
                setText(event.currentTarget.value);
                setGeneratedValue("");
              }}
              placeholder="https://example.com"
              required
              value={text}
            />
          </label>
          {error ? (
            <p aria-live="polite" className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit">Generate QR code</Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        copyText={generatedValue || undefined}
        description={
          generatedValue
            ? "Scan this code to open the encoded text or link."
            : "Your QR code will appear here after you generate it."
        }
        emptyState="Enter text or a link and generate a QR code. Your content stays in your browser."
        onReset={reset}
        resetLabel="Clear"
        title="QR code"
      >
        {generatedValue ? (
          <div className="space-y-4">
            <div className="flex justify-center rounded-xl bg-slate-50 p-4">
              <QRCodeCanvas
                bgColor="#ffffff"
                fgColor="#0f172a"
                level="Q"
                marginSize={4}
                ref={canvasRef}
                size={256}
                title="Generated QR code"
                value={generatedValue}
              />
            </div>
            <Button className="w-full" onClick={downloadPng} variant="secondary">
              Download PNG
            </Button>
          </div>
        ) : null}
      </ResultCard>
    </div>
  );
}
