"use client";

import { useState, type FormEvent } from "react";
import {
  BS_AD_RANGE,
  bsToAd,
  adToBs,
  daysInBsMonth,
  type BSDate,
} from "@/lib/bs-date-converter";
import { BS_END_YEAR, BS_MONTHS, BS_START_YEAR } from "@/lib/bs-month-lengths";
import {
  CalculatorPanel,
  CalculatorSelect,
} from "@/components/calculator-fields";
import { Button } from "@/components/tool-controls";
import { ResultCard } from "@/components/result-card";

type Direction = "bs-to-ad" | "ad-to-bs";
type Result = {
  date: string;
  label: string;
};

const yearOptions = Array.from(
  { length: BS_END_YEAR - BS_START_YEAR + 1 },
  (_, index) => {
    const year = String(BS_START_YEAR + index);
    return { value: year, label: year };
  },
);
const monthOptions = BS_MONTHS.map((name, index) => ({
  value: String(index + 1),
  label: `${String(index + 1).padStart(2, "0")} - ${name}`,
}));

export function BsDateConverter() {
  const [direction, setDirection] = useState<Direction>("bs-to-ad");
  const [bsYear, setBsYear] = useState(String(BS_START_YEAR));
  const [bsMonth, setBsMonth] = useState("1");
  const [bsDay, setBsDay] = useState("1");
  const [adDate, setAdDate] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const monthLength = daysInBsMonth(Number(bsYear), Number(bsMonth));
  const dayOptions = Array.from({ length: monthLength }, (_, index) => {
    const day = String(index + 1);
    return { value: day, label: day };
  });

  function changeYear(value: string) {
    const year = Number(value);
    const dayLimit = daysInBsMonth(year, Number(bsMonth));
    setBsYear(value);
    if (Number(bsDay) > dayLimit) setBsDay(String(dayLimit));
    setResult(null);
    setError("");
  }

  function changeMonth(value: string) {
    const month = Number(value);
    const dayLimit = daysInBsMonth(Number(bsYear), month);
    setBsMonth(value);
    if (Number(bsDay) > dayLimit) setBsDay(String(dayLimit));
    setResult(null);
    setError("");
  }

  function convert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      if (direction === "bs-to-ad") {
        const bsDate: BSDate = {
          year: Number(bsYear),
          month: Number(bsMonth),
          day: Number(bsDay),
        };
        const bsDateLabel = `${bsYear}-${bsMonth.padStart(2, "0")}-${bsDay.padStart(2, "0")}`;
        setResult({
          date: bsToAd(bsDate),
          label: `Gregorian equivalent of BS ${bsDateLabel}`,
        });
      } else {
        if (!adDate) {
          setError("Choose a Gregorian date to convert.");
          setResult(null);
          return;
        }
        const bs = adToBs(adDate);
        setResult({
          date: `${bs.year}-${String(bs.month).padStart(2, "0")}-${String(bs.day).padStart(2, "0")}`,
          label: `Bikram Sambat equivalent of AD ${adDate}`,
        });
      }
    } catch (caught) {
      if (!(caught instanceof RangeError)) throw caught;
      setError(caught.message);
      setResult(null);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={convert}>
          <fieldset>
            <legend className="text-sm font-medium text-slate-700">
              Conversion direction
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-2 rounded-2xl bg-panel-soft p-1.5">
              {(
                [
                  ["bs-to-ad", "BS to AD"],
                  ["ad-to-bs", "AD to BS"],
                ] as const
              ).map(([value, label]) => (
                <button
                  aria-pressed={direction === value}
                  className={`rounded-xl px-3 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    direction === value
                      ? "bg-panel text-accent-link shadow-sm"
                      : "text-ink-muted hover:bg-panel/70 hover:text-ink"
                  }`}
                  key={value}
                  onClick={() => {
                    setDirection(value);
                    setError("");
                    setResult(null);
                  }}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          {direction === "bs-to-ad" ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <CalculatorSelect
                id="bs-year"
                label="BS year"
                onChange={changeYear}
                options={yearOptions}
                value={bsYear}
              />
              <CalculatorSelect
                id="bs-month"
                label="BS month"
                onChange={changeMonth}
                options={monthOptions}
                value={bsMonth}
              />
              <CalculatorSelect
                id="bs-day"
                label="BS day"
                onChange={(value) => {
                  setBsDay(value);
                  setResult(null);
                  setError("");
                }}
                options={dayOptions}
                value={bsDay}
              />
            </div>
          ) : (
            <label
              className="block text-sm font-medium text-slate-700"
              htmlFor="ad-date"
            >
              Gregorian date
              <input
                className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                aria-describedby="ad-date-hint"
                id="ad-date"
                onChange={(event) => {
                  setAdDate(event.currentTarget.value);
                  setResult(null);
                  setError("");
                }}
                max={BS_AD_RANGE.adEnd}
                min={BS_AD_RANGE.adStart}
                type="date"
                value={adDate}
              />
              <span
                className="mt-1 block text-xs font-normal text-slate-500"
                id="ad-date-hint"
              >
                Supported dates: {BS_AD_RANGE.adStart} to {BS_AD_RANGE.adEnd}
              </span>
            </label>
          )}
          {error ? (
            <p aria-live="polite" className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit">Convert date</Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        description={
          result
            ? result.label
            : direction === "bs-to-ad"
              ? "Choose a BS date to see its Gregorian equivalent."
              : "Choose a Gregorian date to see its Bikram Sambat equivalent."
        }
        title={
          direction === "bs-to-ad"
            ? "Gregorian date (AD)"
            : "Bikram Sambat date (BS)"
        }
      >
        {result ? (
          <p className="font-mono text-3xl font-semibold tracking-tight text-indigo-700">
            {result.date}
          </p>
        ) : (
          <div className="space-y-2 rounded-2xl bg-panel-soft p-4 text-sm leading-6 text-ink-muted">
            <p>
              <span className="font-semibold text-ink">
                Supported {direction === "bs-to-ad" ? "BS" : "AD"} dates:{" "}
              </span>
              {direction === "bs-to-ad"
                ? `${BS_AD_RANGE.bsStart} to ${BS_AD_RANGE.bsEnd}`
                : `${BS_AD_RANGE.adStart} to ${BS_AD_RANGE.adEnd}`}
            </p>
            <p>
              <span className="font-semibold text-ink">
                Equivalent {direction === "bs-to-ad" ? "AD" : "BS"} range:{" "}
              </span>
              {direction === "bs-to-ad"
                ? `${BS_AD_RANGE.adStart} to ${BS_AD_RANGE.adEnd}`
                : `${BS_AD_RANGE.bsStart} to ${BS_AD_RANGE.bsEnd}`}
            </p>
          </div>
        )}
      </ResultCard>
    </div>
  );
}
