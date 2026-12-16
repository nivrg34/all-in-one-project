"use client";

import {
  CalculatorInput,
  CalculatorPanel,
  formatAmount,
} from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import { usePersistedInputs } from "@/hooks/use-persisted-inputs";
import { calculateEmi, type EmiResult } from "@/lib/emi";

type EmiInputs = {
  amount: string;
  annualRate: string;
  tenureYears: string;
};

const initialInputs: EmiInputs = {
  amount: "",
  annualRate: "",
  tenureYears: "",
};

function isEmiInputs(value: unknown): value is EmiInputs {
  return (
    typeof value === "object" &&
    value !== null &&
    "amount" in value &&
    typeof value.amount === "string" &&
    "annualRate" in value &&
    typeof value.annualRate === "string" &&
    "tenureYears" in value &&
    typeof value.tenureYears === "string"
  );
}

export function EmiCalculator() {
  const [inputs, setInputs] = usePersistedInputs(
    "emi-calculator",
    initialInputs,
    isEmiInputs,
  );
  const allValuesEntered = Object.values(inputs).every(
    (value) => value.trim() !== "",
  );
  const principal = Number(inputs.amount);
  const rate = Number(inputs.annualRate);
  const years = Number(inputs.tenureYears);
  const amountError =
    allValuesEntered && (!Number.isFinite(principal) || principal <= 0)
      ? "Loan amount must be a number above zero."
      : "";
  const rateError =
    allValuesEntered && (!Number.isFinite(rate) || rate < 0)
      ? "Annual interest rate must be zero or more."
      : "";
  const tenureError =
    allValuesEntered && (!Number.isInteger(years) || years <= 0)
      ? "Loan tenure must be a whole number of years above zero."
      : "";
  const validationError = amountError || rateError || tenureError;
  let result: EmiResult | null = null;

  if (allValuesEntered && !validationError) {
    result = calculateEmi(principal, rate, years * 12);
  }

  function reset() {
    setInputs(initialInputs);
  }

  const copyText = result
    ? [
        `Monthly payment: ${formatAmount(result.monthlyPayment)}`,
        `Total repayment: ${formatAmount(result.totalPayment)}`,
        `Total interest: ${formatAmount(result.totalInterest)}`,
      ].join("\n")
    : undefined;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <div className="space-y-5">
          <CalculatorInput
            error={amountError}
            id="emi-amount"
            label="Loan amount"
            min="0.01"
            onChange={(amount) =>
              setInputs((current) => ({ ...current, amount }))
            }
            placeholder="e.g. 250000"
            step="any"
            value={inputs.amount}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorInput
              error={rateError}
              id="emi-interest"
              label="Annual interest rate (%)"
              min="0"
              onChange={(annualRate) =>
                setInputs((current) => ({ ...current, annualRate }))
              }
              placeholder="e.g. 8.5"
              step="any"
              value={inputs.annualRate}
            />
            <CalculatorInput
              error={tenureError}
              id="emi-tenure"
              label="Loan tenure (years)"
              min="1"
              onChange={(tenureYears) =>
                setInputs((current) => ({ ...current, tenureYears }))
              }
              placeholder="e.g. 15"
              step="1"
              value={inputs.tenureYears}
            />
          </div>
        </div>
      </CalculatorPanel>

      <ResultCard
        copyText={copyText}
        description="Estimated repayment, using the same currency as your loan amount."
        emptyState="Enter a loan amount, annual rate, and tenure to see your monthly repayment."
        onReset={reset}
        title="Repayment estimate"
      >
        {result ? (
          <dl className="divide-y divide-slate-100">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-slate-600">Monthly payment</dt>
              <dd className="text-result font-bold text-accent-link">
                {formatAmount(result.monthlyPayment)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-slate-600">Total repayment</dt>
              <dd className="font-medium text-slate-900">
                {formatAmount(result.totalPayment)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-slate-600">Total interest</dt>
              <dd className="font-medium text-slate-900">
                {formatAmount(result.totalInterest)}
              </dd>
            </div>
          </dl>
        ) : null}
      </ResultCard>
    </div>
  );
}
