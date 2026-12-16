"use client";

import { useState, type ButtonHTMLAttributes, type DragEvent } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`ui-button ui-button--${variant} ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}

type FileDropBoxProps = {
  accept?: string;
  description?: string;
  onFileSelect: (file: File) => void;
};

export function FileDropBox({
  accept,
  description,
  onFileSelect,
}: FileDropBoxProps) {
  const [isDragging, setIsDragging] = useState(false);

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files.item(0);
    if (file) onFileSelect(file);
  }

  return (
    <label
      className={`file-drop-box block min-h-dropzone cursor-pointer rounded-card border-2 border-dashed p-card text-center transition-colors ${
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
        {description ??
          (accept
            ? `Accepted formats: ${accept}`
            : "Choose a file from your device")}
      </span>
    </label>
  );
}
