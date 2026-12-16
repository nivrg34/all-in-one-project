type ToolCategoryIconProps = {
  category: string;
  className?: string;
};

const categoryColors: Record<string, string> = {
  "Date & time": "bg-amber-100 text-amber-800",
  Calculators: "bg-sky-100 text-sky-800",
  Conversion: "bg-teal-100 text-teal-800",
  Images: "bg-violet-100 text-violet-800",
  PDF: "bg-rose-100 text-rose-800",
  Security: "bg-emerald-100 text-emerald-800",
  Utilities: "bg-orange-100 text-orange-800",
};

export function ToolCategoryIcon({
  category,
  className = "h-12 w-12",
}: ToolCategoryIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`theme-category-icon inline-flex shrink-0 items-center justify-center rounded-2xl ${categoryColors[category] ?? "bg-indigo-100 text-indigo-800"} ${className}`}
    >
      <svg
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
        viewBox="0 0 24 24"
      >
        {category === "Date & time" ? (
          <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 7v5l3.5 2" />
          </>
        ) : category === "Calculators" ? (
          <>
            <rect height="17" rx="2.5" width="14" x="5" y="3.5" />
            <path d="M8.5 7h7m-7 5h.01m3.5 0h.01m3.5 0h.01m-7 4h.01m3.5 0h.01m3.5 0h.01" />
          </>
        ) : category === "Conversion" ? (
          <>
            <path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4" />
          </>
        ) : category === "Images" ? (
          <>
            <rect height="16" rx="2.5" width="19" x="2.5" y="4" />
            <circle cx="8" cy="9" r="1.5" />
            <path d="m3.5 17 5-4 3.5 3 3.5-5 5 6" />
          </>
        ) : category === "PDF" ? (
          <>
            <path d="M7 3.5h7l5 5v12H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
            <path d="M14 3.5v5h5M8 15h8m-8 3h6" />
          </>
        ) : category === "Security" ? (
          <>
            <path d="M12 3 19 6v5c0 4.5-3 7.5-7 10-4-2.5-7-5.5-7-10V6l7-3Z" />
            <path d="m9 12 2 2 4-4" />
          </>
        ) : (
          <>
            <path d="m12 3 1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8L12 3Z" />
            <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
          </>
        )}
      </svg>
    </span>
  );
}
