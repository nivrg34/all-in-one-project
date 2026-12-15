"use client";

import { useState, type FormEvent } from "react";
import { calculateDateDifference } from "@/lib/date-difference";
import { CalculatorInput, CalculatorPanel } from "@/components/calculator-fields";
import { Button } from "@/components/tool-controls";
import { ResultCard } from "@/components/result-card";

type DateDifferenceResult = ReturnType<typeof calculateDateDifference>;

function formatCalendarDifference(result: DateDifferenceResult): string {
  const parts: string[] = [];
  if (result.years) parts.push(`${result.years} years`);
  if (result.months) parts.push(`${result.months} months`);
  if (result.days || parts.length === 0) parts.push(`${result.days} days`);
  return parts.join(", ");
}

export function DateDifferenceCalculator() {
  const [firstDate, setFirstDate] = useState("");
  const [secondDate, setSecondDate] = useState("");
  const [result, setResult] = useState<DateDifferenceResult | null>(null);
  const [error, setError] = useState("");

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firstDate || !secondDate) {
      setError("Choose both dates to calculate their difference.");
      setResult(null);
      return;
    }

    setError("");
    setResult(calculateDateDifference(firstDate, secondDate));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={calculate}>
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorInput
              id="date-difference-first"
              label="First date"
              onChange={setFirstDate}
              type="date"
              value={firstDate}
            />
            <CalculatorInput
              id="date-difference-second"
              label="Second date"
              onChange={setSecondDate}
              type="date"
              value={secondDate}
            />
          </div>
          {error ? (
            <p aria-live="polite" className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit">Calculate difference</Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        description={
          result
            ? "The dates are compared as calendar dates, without time zones or times of day."
            : "Choose any two dates to see their calendar and total-day difference."
        }
        title="Date difference"
      >
        {result ? (
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-slate-600">Calendar difference</dt>
              <dd className="mt-1 text-xl font-semibold text-indigo-700">
                {formatCalendarDifference(result)}
              </dd>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <dt className="text-sm text-slate-600">Total days</dt>
              <dd className="mt-1 text-lg font-semibold text-slate-900">
                {result.totalDays.toLocaleString()}
              </dd>
            </div>
          </dl>
        ) : null}
      </ResultCard>
    </div>
  );
}
