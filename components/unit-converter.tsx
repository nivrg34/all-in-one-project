"use client";

import {
  CalculatorInput,
  CalculatorPanel,
  CalculatorSelect,
  formatCalculatorNumber,
} from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import { usePersistedInputs } from "@/hooks/use-persisted-inputs";
import {
  convertUnit,
  getUnitOptions,
  unitCategories,
  type UnitCategory,
} from "@/lib/unit-converter";

type UnitInputs = {
  category: UnitCategory;
  value: string;
  fromUnit: string;
  toUnit: string;
};

const initialInputs: UnitInputs = {
  category: "length",
  value: "",
  fromUnit: "m",
  toUnit: "ft",
};

function isUnitCategory(value: unknown): value is UnitCategory {
  return unitCategories.some((category) => category.value === value);
}

function isUnitInputs(value: unknown): value is UnitInputs {
  if (
    typeof value !== "object" ||
    value === null ||
    !("category" in value) ||
    !isUnitCategory(value.category) ||
    !("value" in value) ||
    typeof value.value !== "string" ||
    !("fromUnit" in value) ||
    typeof value.fromUnit !== "string" ||
    !("toUnit" in value) ||
    typeof value.toUnit !== "string"
  ) {
    return false;
  }

  const options = getUnitOptions(value.category);
  return (
    options.some((option) => option.value === value.fromUnit) &&
    options.some((option) => option.value === value.toUnit)
  );
}

export function UnitConverter() {
  const [inputs, setInputs] = usePersistedInputs(
    "unit-converter",
    initialInputs,
    isUnitInputs,
  );
  const unitOptions = getUnitOptions(inputs.category);
  const numericValue = Number(inputs.value);
  const hasValue = inputs.value.trim() !== "";
  const validationError =
    hasValue && !Number.isFinite(numericValue)
      ? "Enter a valid number to convert."
      : "";
  const result =
    hasValue && !validationError
      ? convertUnit(
          numericValue,
          inputs.category,
          inputs.fromUnit,
          inputs.toUnit,
        )
      : null;
  const fromLabel =
    unitOptions.find((option) => option.value === inputs.fromUnit)?.label ??
    inputs.fromUnit;
  const toLabel =
    unitOptions.find((option) => option.value === inputs.toUnit)?.label ??
    inputs.toUnit;

  function reset() {
    setInputs(initialInputs);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <div className="space-y-5">
          <CalculatorSelect
            id="unit-category"
            label="Category"
            onChange={(category) => {
              const options = getUnitOptions(category);
              setInputs((current) => ({
                ...current,
                category,
                fromUnit: options[0].value,
                toUnit: options[1]?.value ?? options[0].value,
              }));
            }}
            options={unitCategories}
            value={inputs.category}
          />
          <CalculatorInput
            error={validationError}
            id="unit-value"
            label="Value"
            onChange={(value) =>
              setInputs((current) => ({ ...current, value }))
            }
            placeholder="Enter a value"
            step="any"
            value={inputs.value}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorSelect
              id="unit-from"
              label="From"
              onChange={(fromUnit) =>
                setInputs((current) => ({ ...current, fromUnit }))
              }
              options={unitOptions}
              value={inputs.fromUnit}
            />
            <CalculatorSelect
              id="unit-to"
              label="To"
              onChange={(toUnit) =>
                setInputs((current) => ({ ...current, toUnit }))
              }
              options={unitOptions}
              value={inputs.toUnit}
            />
          </div>
        </div>
      </CalculatorPanel>

      <ResultCard
        copyText={
          result !== null
            ? `${inputs.value} ${fromLabel} = ${formatCalculatorNumber(result)} ${toLabel}`
            : undefined
        }
        description="Converted value in the selected unit."
        emptyState="Choose units and enter a value to see the conversion."
        onReset={reset}
        title="Conversion result"
      >
        {result !== null ? (
          <p className="text-result font-bold tracking-tight text-accent-link">
            {formatCalculatorNumber(result)}{" "}
            <span className="text-lg font-medium">{toLabel}</span>
          </p>
        ) : null}
      </ResultCard>
    </div>
  );
}
