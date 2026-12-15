"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/tool-controls";
import {
  CalculatorInput,
  CalculatorPanel,
  CalculatorSelect,
  formatCalculatorNumber,
} from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import {
  convertUnit,
  getUnitOptions,
  unitCategories,
  type UnitCategory,
} from "@/lib/unit-converter";

export function UnitConverter() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [value, setValue] = useState("");
  const [fromUnit, setFromUnit] = useState("m");
  const [toUnit, setToUnit] = useState("ft");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState("");
  const unitOptions = getUnitOptions(category);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
      setError("Enter a valid number to convert.");
      setResult(null);
      return;
    }

    setError("");
    setResult(convertUnit(numericValue, category, fromUnit, toUnit));
  }

  function changeCategory(nextCategory: UnitCategory) {
    const options = getUnitOptions(nextCategory);
    setCategory(nextCategory);
    setFromUnit(options[0].value);
    setToUnit(options[1]?.value ?? options[0].value);
    setResult(null);
    setError("");
  }

  const fromLabel =
    unitOptions.find((option) => option.value === fromUnit)?.label ?? fromUnit;
  const toLabel =
    unitOptions.find((option) => option.value === toUnit)?.label ?? toUnit;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={calculate}>
          <CalculatorSelect
            id="unit-category"
            label="Category"
            onChange={changeCategory}
            options={unitCategories}
            value={category}
          />
          <CalculatorInput
            id="unit-value"
            label="Value"
            onChange={(nextValue) => {
              setValue(nextValue);
              setResult(null);
            }}
            placeholder="Enter a value"
            step="any"
            value={value}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorSelect
              id="unit-from"
              label="From"
              onChange={(nextUnit) => {
                setFromUnit(nextUnit);
                setResult(null);
              }}
              options={unitOptions}
              value={fromUnit}
            />
            <CalculatorSelect
              id="unit-to"
              label="To"
              onChange={(nextUnit) => {
                setToUnit(nextUnit);
                setResult(null);
              }}
              options={unitOptions}
              value={toUnit}
            />
          </div>
          {error ? (
            <p aria-live="polite" className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit">Convert</Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        description={
          result === null
            ? "Choose units and enter a value to convert."
            : `${value} ${fromLabel} equals`
        }
        title="Conversion result"
      >
        {result !== null ? (
          <p className="text-3xl font-semibold tracking-tight text-indigo-700">
            {formatCalculatorNumber(result)}{" "}
            <span className="text-lg font-medium">{toLabel}</span>
          </p>
        ) : null}
      </ResultCard>
    </div>
  );
}
