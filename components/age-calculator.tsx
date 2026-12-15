"use client";

import { useState, type FormEvent } from "react";
import { calculateAge } from "@/lib/age";
import { CalculatorInput, CalculatorPanel } from "@/components/calculator-fields";
import { Button } from "@/components/tool-controls";
import { ResultCard } from "@/components/result-card";

type AgeResult = ReturnType<typeof calculateAge>;

function formatAge({ years, months, days }: AgeResult): string {
  return [
    `${years} ${years === 1 ? "year" : "years"}`,
    `${months} ${months === 1 ? "month" : "months"}`,
    `${days} ${days === 1 ? "day" : "days"}`,
  ].join(", ");
}

export function AgeCalculator() {
  const [birthDate, setBirthDate] = useState("");
  const [asOfDate, setAsOfDate] = useState("");
  const [result, setResult] = useState<AgeResult | null>(null);
  const [error, setError] = useState("");

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!birthDate || !asOfDate) {
      setError("Choose both dates to calculate an age.");
      setResult(null);
      return;
    }
    if (birthDate > asOfDate) {
      setError("Birth date must be on or before the calculation date.");
      setResult(null);
      return;
    }

    setError("");
    setResult(calculateAge(birthDate, asOfDate));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={calculate}>
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorInput
              id="age-birth-date"
              label="Date of birth"
              onChange={setBirthDate}
              type="date"
              value={birthDate}
            />
            <CalculatorInput
              id="age-as-of-date"
              label="Calculate age on"
              onChange={setAsOfDate}
              type="date"
              value={asOfDate}
            />
          </div>
          {error ? (
            <p aria-live="polite" className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit">Calculate age</Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        description="Enter a birth date and a calculation date to see an exact calendar age."
        title={result ? "Age on selected date" : "Your result"}
      >
        {result ? (
          <p className="text-2xl font-semibold tracking-tight text-indigo-700">
            {formatAge(result)}
          </p>
        ) : null}
      </ResultCard>
    </div>
  );
}
