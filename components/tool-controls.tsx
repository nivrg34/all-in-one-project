"use client";

import { useState, type ButtonHTMLAttributes, type DragEvent } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: ButtonProps) {
  const variantClasses =
    variant === "primary"
      ? "bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-indigo-600"
      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-slate-500";

  return (
    <button
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variantClasses} ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}

type FileDropBoxProps = {
  accept?: string;
  onFileSelect: (file: File) => void;
};

export function FileDropBox({ accept, onFileSelect }: FileDropBoxProps) {
  const [isDragging, setIsDragging] = useState(false);

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files.item(0);
    if (file) onFileSelect(file);
  }

  return (
    <label
      className={`block cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition ${
        isDragging
          ? "border-indigo-500 bg-indigo-50"
          : "border-line bg-panel-soft hover:border-indigo-400 hover:bg-indigo-50/60"
      }`}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setIsDragging(false);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <input
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          const file = event.currentTarget.files?.item(0);
          if (file) onFileSelect(file);
          event.currentTarget.value = "";
        }}
        type="file"
      />
      <span
        aria-hidden="true"
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-panel text-xl text-indigo-700 shadow-sm ring-1 ring-line"
      >
        <svg
          aria-hidden="true"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 16V4m0 0L7 9m5-5 5 5M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      </span>
      <span className="mt-4 block text-sm font-semibold text-slate-900">
        Drop your file here, or{" "}
        <span className="text-indigo-600 underline underline-offset-2">
          browse
        </span>
      </span>
      <span className="mt-1 block text-xs text-slate-500">
        {accept ? `Accepted formats: ${accept}` : "Choose a file from your device"}
      </span>
    </label>
  );
}
