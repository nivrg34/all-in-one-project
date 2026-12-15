import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { ToolLinks } from "@/components/tool-links";
import { ThemePicker } from "@/components/theme-picker";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-panel/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 sm:gap-3"
          href="/"
        >
          <BrandMark className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
          <span className="sr-only truncate text-base font-bold tracking-tight text-ink sm:not-sr-only sm:text-[17px]">
            Handy <span className="text-accent-link">Tools</span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center">
          <ThemePicker />
        </div>
      </div>
      <ToolLinks />
    </header>
  );
}
