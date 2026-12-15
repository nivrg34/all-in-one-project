"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/tool-controls";
import { CalculatorPanel } from "@/components/calculator-fields";
import { ResultCard } from "@/components/result-card";
import {
  generatePassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type PasswordOptions,
} from "@/lib/password";

const initialOptions: PasswordOptions = {
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: false,
};

const optionLabels: { key: keyof PasswordOptions; label: string }[] = [
  { key: "lowercase", label: "Lowercase letters" },
  { key: "uppercase", label: "Uppercase letters" },
  { key: "numbers", label: "Numbers" },
  { key: "symbols", label: "Symbols" },
];

export function PasswordGenerator() {
  const [length, setLength] = useState("16");
  const [options, setOptions] = useState(initialOptions);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const generated = generatePassword(Number(length), options);
      setPassword(generated);
      setVisible(false);
      setError("");
      setCopyMessage("");
    } catch (caught) {
      if (!(caught instanceof RangeError)) throw caught;
      setError(caught.message);
      setPassword("");
    }
  }

  function copyPassword() {
    if (!password) return;
    if (!navigator.clipboard) {
      setCopyMessage("Clipboard is unavailable. Select and copy the password.");
      return;
    }

    navigator.clipboard.writeText(password).then(
      () => setCopyMessage("Password copied."),
      () => setCopyMessage("Copy was blocked. Select and copy the password."),
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={generate}>
          <label
            className="block text-sm font-medium text-slate-700"
            htmlFor="password-length"
          >
            Password length
            <input
              className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              id="password-length"
              max={MAX_PASSWORD_LENGTH}
              min={MIN_PASSWORD_LENGTH}
              onChange={(event) => {
                setLength(event.currentTarget.value);
                setPassword("");
              }}
              required
              type="number"
              value={length}
            />
          </label>
          <fieldset>
            <legend className="text-sm font-medium text-slate-700">
              Include character types
            </legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {optionLabels.map(({ key, label }) => (
                <label
                  className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
                  key={key}
                >
                  <input
                    checked={options[key]}
                    className="h-4 w-4 accent-indigo-600"
                    onChange={(event) => {
                      setOptions((current) => ({
                        ...current,
                        [key]: event.currentTarget.checked,
                      }));
                      setPassword("");
                    }}
                    type="checkbox"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {error ? (
            <p aria-live="polite" className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit">Generate password</Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        description={
          password
            ? "Generated locally with the browser's cryptographic random number generator."
            : "Choose the length and character types for your password."
        }
        title="Generated password"
      >
        {password ? (
          <div className="space-y-4">
            <input
              aria-label="Generated password"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 font-mono text-base text-slate-900"
              readOnly
              type={visible ? "text" : "password"}
              value={password}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  checked={visible}
                  className="h-4 w-4 accent-indigo-600"
                  onChange={(event) => setVisible(event.currentTarget.checked)}
                  type="checkbox"
                />
                Show password
              </label>
              <Button onClick={copyPassword} variant="secondary">
                Copy
              </Button>
            </div>
            {copyMessage ? (
              <p aria-live="polite" className="text-sm text-slate-600">
                {copyMessage}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
            Your password will be shown here once generated. It is not stored or
            sent anywhere.
          </p>
        )}
      </ResultCard>
    </div>
  );
}
