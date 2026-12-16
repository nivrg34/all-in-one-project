"use client";

import { CalculatorPanel, CalculatorInput, CalculatorSelect, formatCalculatorNumber } from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import { usePersistedInputs } from "@/hooks/use-persisted-inputs";
import {
  percentageChange,
  percentageFrom,
  percentageOf,
} from "@/lib/percentage";

type Mode = "of" | "is" | "change";
type PercentageInputs = { mode: Mode; first: string; second: string };
type PercentageResult = {
  label: string;
  value: number;
  unit: "%" | "";
};

const initialInputs: PercentageInputs = {
  mode: "of",
  first: "",
  second: "",
};

const modes = [
  { value: "of", label: "Find a percentage of a value" },
  { value: "is", label: "Find what percentage one value is of another" },
  { value: "change", label: "Find percentage change" },
] satisfies { value: Mode; label: string }[];

function isPercentageInputs(value: unknown): value is PercentageInputs {
  return (
    typeof value === "object" &&
    value !== null &&
    "mode" in value &&
    (value.mode === "of" || value.mode === "is" || value.mode === "change") &&
    "first" in value &&
    typeof value.first === "string" &&
    "second" in value &&
    typeof value.second === "string"
  );
}

export function PercentageCalculator() {
  const [inputs, setInputs] = usePersistedInputs(
    "percentage-calculator",
    initialInputs,
    isPercentageInputs,
  );
  const bothValuesEntered = inputs.first.trim() !== "" && inputs.second.trim() !== "";
  const firstValue = Number(inputs.first);
  const secondValue = Number(inputs.second);
  const firstError =
    bothValuesEntered && !Number.isFinite(firstValue)
      ? "Enter a valid number."
      : bothValuesEntered && inputs.mode === "change" && firstValue === 0
        ? "Percentage change needs a non-zero previous value."
        : "";
  const secondError =
    bothValuesEntered && !Number.isFinite(secondValue)
      ? "Enter a valid number."
      : bothValuesEntered && inputs.mode === "is" && secondValue === 0
        ? "The whole value must not be zero."
        : "";
  const validationError = firstError || secondError;
  let result: PercentageResult | null = null;

  if (bothValuesEntered) {
    if (!validationError && inputs.mode === "of") {
      result = {
        label: `${formatCalculatorNumber(firstValue)}% of ${formatCalculatorNumber(secondValue)}`,
        value: percentageOf(firstValue, secondValue),
        unit: "",
      };
    } else if (!validationError && inputs.mode === "is") {
      result = {
        label: `${formatCalculatorNumber(firstValue)} is what percent of ${formatCalculatorNumber(secondValue)}`,
        value: percentageFrom(firstValue, secondValue),
        unit: "%",
      };
    } else if (!validationError) {
      result = {
        label: "Percentage change",
        value: percentageChange(firstValue, secondValue),
        unit: "%",
      };
    }
  }

  function reset() {
    setInputs(initialInputs);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <div className="space-y-5">
          <CalculatorSelect
            id="percentage-mode"
            label="Calculation"
            onChange={(mode) =>
              setInputs((current) => ({ ...current, mode }))
            }
            options={modes}
            value={inputs.mode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorInput
              error={firstError}
              id="percentage-first"
              label={
                inputs.mode === "of"
                  ? "Percentage"
                  : inputs.mode === "is"
                    ? "Part"
                    : "Previous value"
              }
              onChange={(first) =>
                setInputs((current) => ({ ...current, first }))
              }
              placeholder={inputs.mode === "of" ? "e.g. 15" : "e.g. 80"}
              step="any"
              value={inputs.first}
            />
            <CalculatorInput
              error={secondError}
              id="percentage-second"
              label={
                inputs.mode === "of"
                  ? "Value"
                  : inputs.mode === "is"
                    ? "Whole"
                    : "Current value"
              }
              onChange={(second) =>
                setInputs((current) => ({ ...current, second }))
              }
              placeholder={inputs.mode === "of" ? "e.g. 200" : "e.g. 100"}
              step="any"
              value={inputs.second}
            />
          </div>
        </div>
      </CalculatorPanel>

      <ResultCard
        copyText={
          result
            ? `${result.label}: ${formatCalculatorNumber(result.value)}${result.unit}`
            : undefined
        }
        description={result?.label ?? "The result updates as you enter values."}
        emptyState="Choose a calculation and enter two values to see the result."
        onReset={reset}
        title="Your result"
      >
        {result ? (
          <p className="text-result font-bold tracking-tight text-accent-link">
            {formatCalculatorNumber(result.value)}
            {result.unit}
          </p>
        ) : null}
      </ResultCard>
    </div>
  );
}
