"use client";

import { useSyncExternalStore } from "react";
import {
  BS_AD_RANGE,
  adToBs,
  bsToAd,
  daysInBsMonth,
  type BSDate,
} from "@/lib/bs-date-converter";
import { BS_END_YEAR, BS_MONTHS, BS_START_YEAR } from "@/lib/bs-month-lengths";
import {
  CalculatorPanel,
  CalculatorSelect,
} from "@/components/calculator-fields";
import {
  isDateInputValue,
  usePersistedInputs,
} from "@/hooks/use-persisted-inputs";

type Direction = "bs" | "ad";
type BSConverterInputs = {
  direction: Direction;
  selectedDate: string | null;
};

const initialInputs: BSConverterInputs = {
  direction: "bs",
  selectedDate: null,
};

function isBSConverterInputs(value: unknown): value is BSConverterInputs {
  if (
    typeof value !== "object" ||
    value === null ||
    !("direction" in value) ||
    (value.direction !== "bs" && value.direction !== "ad") ||
    !("selectedDate" in value)
  ) {
    return false;
  }

  return (
    value.selectedDate === null ||
    (isDateInputValue(value.selectedDate) &&
      value.selectedDate >= BS_AD_RANGE.adStart &&
      value.selectedDate <= BS_AD_RANGE.adEnd)
  );
}

const bsYearOptions = Array.from(
  { length: BS_END_YEAR - BS_START_YEAR + 1 },
  (_, index) => {
    const year = String(BS_START_YEAR + index);
    return { value: year, label: year };
  },
);
const bsMonthOptions = BS_MONTHS.map((name, index) => ({
  value: String(index + 1),
  label: name,
}));
const adMonthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const adStartYear = Number(BS_AD_RANGE.adStart.slice(0, 4));
const adEndYear = Number(BS_AD_RANGE.adEnd.slice(0, 4));
const adYearOptions = Array.from(
  { length: adEndYear - adStartYear + 1 },
  (_, index) => {
    const year = String(adStartYear + index);
    return { value: year, label: year };
  },
);

function daysInAdMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function dateOnly(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatAdDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  });
}

function formatWeekday(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    timeZone: "UTC",
  });
}

function getTodayDate(): string {
  const today = new Date();
  return dateOnly(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate(),
  );
}

function subscribeToToday(onStoreChange: () => void) {
  window.addEventListener("focus", onStoreChange);
  document.addEventListener("visibilitychange", onStoreChange);
  return () => {
    window.removeEventListener("focus", onStoreChange);
    document.removeEventListener("visibilitychange", onStoreChange);
  };
}

function getServerTodaySnapshot(): string {
  return BS_AD_RANGE.adStart;
}

export function BsDateConverter() {
  const [inputs, setInputs] = usePersistedInputs(
    "bs-ad-converter",
    initialInputs,
    isBSConverterInputs,
  );
  const { direction, selectedDate } = inputs;
  const today = useSyncExternalStore(
    subscribeToToday,
    getTodayDate,
    getServerTodaySnapshot,
  );
  const todayIsSupported =
    today >= BS_AD_RANGE.adStart && today <= BS_AD_RANGE.adEnd;
  const adDate =
    selectedDate ?? (todayIsSupported ? today : BS_AD_RANGE.adEnd);
  const error =
    selectedDate === null && !todayIsSupported
      ? `Today's date is outside the supported range. Showing the latest supported date, ${BS_AD_RANGE.adEnd}.`
      : "";

  const bsDate = adToBs(adDate);
  const bsMonthLength = daysInBsMonth(bsDate.year, bsDate.month);
  const bsDays = Array.from({ length: bsMonthLength }, (_, index) => {
    const day = String(index + 1);
    return { value: day, label: day };
  });
  const adYear = Number(adDate.slice(0, 4));
  const adMonth = Number(adDate.slice(5, 7));
  const adDay = Number(adDate.slice(8, 10));
  const adDays = Array.from(
    { length: daysInAdMonth(adYear, adMonth) },
    (_, index) => index + 1,
  )
    .filter((day) => {
      const candidate = dateOnly(adYear, adMonth, day);
      return candidate >= BS_AD_RANGE.adStart && candidate <= BS_AD_RANGE.adEnd;
    })
    .map((day) => ({ value: String(day), label: String(day) }));
  const weekday = formatWeekday(adDate);
  const bsLabel = `${BS_MONTHS[bsDate.month - 1]} ${bsDate.day}, ${bsDate.year}`;
  const adLabel = formatAdDate(adDate);

  function updateAdDate(year: number, month: number, day: number) {
    const normalizedDay = Math.min(day, daysInAdMonth(year, month));
    let nextDate = dateOnly(year, month, normalizedDay);
    if (nextDate < BS_AD_RANGE.adStart) nextDate = BS_AD_RANGE.adStart;
    if (nextDate > BS_AD_RANGE.adEnd) nextDate = BS_AD_RANGE.adEnd;
    setInputs((current) => ({ ...current, selectedDate: nextDate }));
  }

  function updateBsDate(nextDate: BSDate) {
    const day = Math.min(
      nextDate.day,
      daysInBsMonth(nextDate.year, nextDate.month),
    );
    setInputs((current) => ({
      ...current,
      selectedDate: bsToAd({ ...nextDate, day }),
    }));
  }

  return (
    <CalculatorPanel>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-ink-muted">Date</h2>
          <div
            aria-label="Date system"
            className="inline-flex rounded-xl border border-line bg-panel p-1"
            role="group"
          >
            {(["bs", "ad"] as const).map((value) => (
              <button
                aria-label={`Use ${value.toUpperCase()} as the date system`}
                aria-pressed={direction === value}
                className={`min-h-touch min-w-12 rounded-lg px-3 py-1.5 text-sm font-bold transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  direction === value
                    ? "date-converter-toggle-active"
                    : "text-ink-muted hover:bg-panel-soft hover:text-ink"
                }`}
                key={value}
                onClick={() =>
                  setInputs((current) => ({ ...current, direction: value }))
                }
                type="button"
              >
                {value.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {direction === "bs" ? (
          <div
            className="date-converter-inputs grid gap-3 sm:grid-cols-3"
            key={direction}
          >
            <CalculatorSelect
              id="bs-year"
              label="Year"
              onChange={(value) =>
                updateBsDate({ ...bsDate, year: Number(value) })
              }
              options={bsYearOptions}
              value={String(bsDate.year)}
            />
            <CalculatorSelect
              id="bs-month"
              label="Month"
              onChange={(value) =>
                updateBsDate({ ...bsDate, month: Number(value) })
              }
              options={bsMonthOptions}
              value={String(bsDate.month)}
            />
            <CalculatorSelect
              id="bs-day"
              label="Day"
              onChange={(value) =>
                updateBsDate({ ...bsDate, day: Number(value) })
              }
              options={bsDays}
              value={String(bsDate.day)}
            />
          </div>
        ) : (
          <div
            className="date-converter-inputs grid gap-3 sm:grid-cols-3"
            key={direction}
          >
            <CalculatorSelect
              id="ad-year"
              label="Year"
              onChange={(value) =>
                updateAdDate(Number(value), adMonth, adDay)
              }
              options={adYearOptions}
              value={String(adYear)}
            />
            <CalculatorSelect
              id="ad-month"
              label="Month"
              onChange={(value) =>
                updateAdDate(adYear, Number(value), adDay)
              }
              options={adMonthNames
                .map((name, index) => ({
                  value: String(index + 1),
                  label: name,
                }))
                .filter(({ value }) => {
                  const month = Number(value);
                  const monthStart = dateOnly(adYear, month, 1);
                  const monthEnd = dateOnly(
                    adYear,
                    month,
                    daysInAdMonth(adYear, month),
                  );
                  return (
                    monthEnd >= BS_AD_RANGE.adStart &&
                    monthStart <= BS_AD_RANGE.adEnd
                  );
                })}
              value={String(adMonth)}
            />
            <CalculatorSelect
              id="ad-day"
              label="Day"
              onChange={(value) =>
                updateAdDate(adYear, adMonth, Number(value))
              }
              options={adDays}
              value={String(adDay)}
            />
          </div>
        )}

        {error ? (
          <p aria-live="polite" className="text-sm text-red-700" role="status">
            {error}
          </p>
        ) : null}

        <div
          aria-live="polite"
          className="grid gap-3 sm:grid-cols-2"
          role="status"
        >
          <div className="date-converter-result rounded-2xl border p-4 sm:p-5">
            <p className="text-xs font-semibold text-ink-muted">
              Bikram Sambat
            </p>
            <p className="mt-1 text-2xl font-bold leading-tight tracking-tight date-converter-result-text sm:text-[1.75rem]">
              {bsLabel}
            </p>
            <p className="mt-0.5 text-sm text-ink-muted">{weekday}</p>
          </div>
          <div className="date-converter-result rounded-2xl border p-4 sm:p-5">
            <p className="text-xs font-semibold text-ink-muted">
              Gregorian (AD)
            </p>
            <p className="mt-1 text-2xl font-bold leading-tight tracking-tight date-converter-result-text sm:text-[1.75rem]">
              {adLabel}
            </p>
            <p className="mt-0.5 text-sm text-ink-muted">{weekday}</p>
          </div>
        </div>
      </div>
    </CalculatorPanel>
  );
}
