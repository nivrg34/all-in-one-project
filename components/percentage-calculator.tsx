"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/tool-controls";
import { ResultCard } from "@/components/result-card";
import {
  CalculatorInput,
  CalculatorPanel,
  CalculatorSelect,
  formatCalculatorNumber,
} from "@/components/calculator-fields";
import {
  percentageChange,
  percentageFrom,
  percentageOf,
} from "@/lib/percentage";

type Mode = "of" | "is" | "change";
type PercentageResult = {
  label: string;
  value: number;
  unit: "%" | "";
};

const modes = [
  { value: "of", label: "Find a percentage of a value" },
  { value: "is", label: "Find what percentage one value is of another" },
  { value: "change", label: "Find percentage change" },
] satisfies { value: Mode; label: string }[];

export function PercentageCalculator() {
  const [mode, setMode] = useState<Mode>("of");
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [result, setResult] = useState<PercentageResult | null>(null);
  const [error, setError] = useState("");

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstValue = Number(first);
    const secondValue = Number(second);
    if (!Number.isFinite(firstValue) || !Number.isFinite(secondValue)) {
      setError("Enter valid numbers in both fields.");
      setResult(null);
      return;
    }

    if (mode === "is" && secondValue === 0) {
      setError("The whole value must not be zero.");
      setResult(null);
      return;
    }
    if (mode === "change" && firstValue === 0) {
      setError("Percentage change is undefined from a zero baseline.");
      setResult(null);
      return;
    }

    setError("");
    if (mode === "of") {
      setResult({
        label: `${formatCalculatorNumber(firstValue)}% of ${formatCalculatorNumber(secondValue)}`,
        value: percentageOf(firstValue, secondValue),
        unit: "",
      });
    } else if (mode === "is") {
      setResult({
        label: `${formatCalculatorNumber(firstValue)} is what percent of ${formatCalculatorNumber(secondValue)}`,
        value: percentageFrom(firstValue, secondValue),
        unit: "%",
      });
    } else {
      setResult({
        label: "Percentage change",
        value: percentageChange(firstValue, secondValue),
        unit: "%",
      });
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={calculate}>
          <CalculatorSelect
            id="percentage-mode"
            label="Calculation"
            onChange={(value) => {
              setMode(value);
              setError("");
              setResult(null);
            }}
            options={modes}
            value={mode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorInput
              id="percentage-first"
              label={
                mode === "of"
                  ? "Percentage"
                  : mode === "is"
                    ? "Part"
                    : "Previous value"
              }
              onChange={setFirst}
              placeholder={mode === "of" ? "e.g. 15" : "e.g. 80"}
              step="any"
              value={first}
            />
            <CalculatorInput
              id="percentage-second"
              label={
                mode === "of"
                  ? "Value"
                  : mode === "is"
                    ? "Whole"
                    : "Current value"
              }
              onChange={setSecond}
              placeholder={mode === "of" ? "e.g. 200" : "e.g. 100"}
              step="any"
              value={second}
            />
          </div>
          {error ? (
            <p aria-live="polite" className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit">Calculate</Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        description={
          result
            ? result.label
            : "Choose a calculation and enter two values to see the result."
        }
        title="Your result"
      >
        {result ? (
          <p className="text-3xl font-semibold tracking-tight text-indigo-700">
            {formatCalculatorNumber(result.value)}
            {result.unit}
          </p>
        ) : null}
      </ResultCard>
    </div>
  );
}
