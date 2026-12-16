import type { ReactNode } from "react";

type CalculatorInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "number" | "date";
  min?: number | string;
  step?: number | string;
  placeholder?: string;
  error?: string;
  invalid?: boolean;
};

export function CalculatorInput({
  id,
  label,
  value,
  onChange,
  type = "number",
  min,
  step,
  placeholder,
  error,
  invalid = false,
}: CalculatorInputProps) {
  return (
    <label className="ui-field-label" htmlFor={id}>
      {label}
      <input
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={error || invalid ? true : undefined}
        className="ui-input"
        id={id}
        min={min}
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        required
        step={step}
        type={type}
        value={value}
      />
      {error ? (
        <span
          className="mt-1 block text-sm font-normal text-red-700"
          id={`${id}-error`}
          role="alert"
        >
          {error}
        </span>
      ) : null}
    </label>
  );
}

export type SelectOption<Value extends string> = {
  value: Value;
  label: string;
};

type CalculatorSelectProps<Value extends string> = {
  id: string;
  label: string;
  value: Value;
  options: readonly SelectOption<Value>[];
  onChange: (value: Value) => void;
};

export function CalculatorSelect<Value extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: CalculatorSelectProps<Value>) {
  return (
    <label className="ui-field-label" htmlFor={id}>
      {label}
      <select
        className="ui-select"
        id={id}
        onChange={(event) => {
          const option = options.find(
            (item) => item.value === event.currentTarget.value,
          );
          if (option) onChange(option.value);
        }}
        value={value}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CalculatorPanel({ children }: { children: ReactNode }) {
  return <div className="ui-card">{children}</div>;
}

export function formatCalculatorNumber(value: number): string {
  return new Intl.NumberFormat(undefined, {
    maximumSignificantDigits: 10,
  }).format(value);
}

export function formatAmount(value: number): string {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
