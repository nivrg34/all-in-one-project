import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function Footer() {
  return (
    <footer className="border-t border-line bg-panel">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link className="flex items-center gap-2.5" href="/">
          <BrandMark className="h-8 w-8" />
          <span className="font-semibold text-slate-800">Handy Tools</span>
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <span>Your files stay on your device.</span>
          <Link
            className="font-medium text-slate-600 transition hover:text-indigo-700"
            href="/privacy"
          >
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
