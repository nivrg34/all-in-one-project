"use client";

import { calculateDateDifference } from "@/lib/date-difference";
import { CalculatorInput, CalculatorPanel } from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import {
  isDateInputValue,
  usePersistedInputs,
} from "@/hooks/use-persisted-inputs";

type DateDifferenceResult = ReturnType<typeof calculateDateDifference>;
type DateDifferenceInputs = { firstDate: string; secondDate: string };

const initialInputs: DateDifferenceInputs = {
  firstDate: "",
  secondDate: "",
};

function isDateDifferenceInputs(value: unknown): value is DateDifferenceInputs {
  return (
    typeof value === "object" &&
    value !== null &&
    "firstDate" in value &&
    isDateInputValue(value.firstDate) &&
    "secondDate" in value &&
    isDateInputValue(value.secondDate)
  );
}

function formatCalendarDifference(result: DateDifferenceResult): string {
  const parts: string[] = [];
  if (result.years) parts.push(`${result.years} years`);
  if (result.months) parts.push(`${result.months} months`);
  if (result.days || parts.length === 0) parts.push(`${result.days} days`);
  return parts.join(", ");
}

export function DateDifferenceCalculator() {
  const [inputs, setInputs] = usePersistedInputs(
    "date-difference",
    initialInputs,
    isDateDifferenceInputs,
  );
  const result =
    inputs.firstDate && inputs.secondDate
      ? calculateDateDifference(inputs.firstDate, inputs.secondDate)
      : null;

  function reset() {
    setInputs(initialInputs);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <div className="grid gap-4 sm:grid-cols-2">
          <CalculatorInput
            id="date-difference-first"
            label="First date"
            onChange={(firstDate) =>
              setInputs((current) => ({ ...current, firstDate }))
            }
            type="date"
            value={inputs.firstDate}
          />
          <CalculatorInput
            id="date-difference-second"
            label="Second date"
            onChange={(secondDate) =>
              setInputs((current) => ({ ...current, secondDate }))
            }
            type="date"
            value={inputs.secondDate}
          />
        </div>
      </CalculatorPanel>

      <ResultCard
        copyText={
          result
            ? `Calendar difference: ${formatCalendarDifference(result)}\nTotal days: ${result.totalDays.toLocaleString()}`
            : undefined
        }
        description="Calendar difference and total days between the selected dates."
        emptyState="Choose any two dates to see their calendar and total-day difference."
        onReset={reset}
        title="Date difference"
      >
        {result ? (
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-slate-600">Calendar difference</dt>
              <dd className="mt-1 text-result font-bold text-accent-link">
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
