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
}: CalculatorInputProps) {
  return (
    <label className="block text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <input
        className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        id={id}
        min={min}
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        required
        step={step}
        type={type}
        value={value}
      />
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
    <label className="block text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <select
        className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
  return (
    <div         className="rounded-3xl border border-line bg-panel p-5 shadow-[0_8px_28px_rgba(32,54,39,0.045)] sm:p-7">
      {children}
    </div>
  );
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
