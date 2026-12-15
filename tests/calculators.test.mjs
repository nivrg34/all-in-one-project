import assert from "node:assert/strict";
import test from "node:test";
import { calculateAge } from "../lib/age.ts";
import { calculateDateDifference } from "../lib/date-difference.ts";
import { calculateEmi } from "../lib/emi.ts";
import {
  adToBs,
  bsToAd,
  BS_AD_RANGE,
  daysInBsMonth,
} from "../lib/bs-date-converter.ts";
import { generatePassword } from "../lib/password.ts";
import {
  percentageChange,
  percentageFrom,
  percentageOf,
} from "../lib/percentage.ts";
import { convertUnit } from "../lib/unit-converter.ts";

test("percentage calculations cover each supported operation", () => {
  assert.equal(percentageOf(15, 200), 30);
  assert.equal(percentageFrom(30, 200), 15);
  assert.equal(percentageChange(80, 100), 25);
  assert.equal(percentageChange(100, 80), -20);
});

test("percentage calculations reject undefined denominators", () => {
  assert.throws(() => percentageFrom(10, 0), RangeError);
  assert.throws(() => percentageChange(0, 10), RangeError);
});

test("age calculation handles leap-day birthdays and rejects future dates", () => {
  assert.deepEqual(calculateAge("2000-02-29", "2021-02-28"), {
    years: 21,
    months: 0,
    days: 0,
  });
  assert.throws(() => calculateAge("2025-01-01", "2024-12-31"), RangeError);
  assert.throws(() => calculateAge("2023-02-29", "2024-01-01"), RangeError);
});

test("unit conversion supports metric, imperial, and temperature units", () => {
  assert.equal(convertUnit(1, "length", "km", "m"), 1000);
  assert.equal(convertUnit(1, "mass", "kg", "g"), 1000);
  assert.ok(Math.abs(convertUnit(32, "temperature", "f", "c")) < 1e-10);
  assert.throws(
    () => convertUnit(1, "length", "m", "kg"),
    RangeError,
  );
});

test("EMI calculation handles zero and nonzero interest", () => {
  assert.deepEqual(calculateEmi(1200, 0, 12), {
    monthlyPayment: 100,
    totalPayment: 1200,
    totalInterest: 0,
  });

  const result = calculateEmi(100000, 12, 12);
  assert.ok(Math.abs(result.monthlyPayment - 8884.878867834166) < 1e-8);
  assert.ok(Math.abs(result.totalPayment - result.monthlyPayment * 12) < 1e-8);
  assert.ok(result.totalInterest > 0);
});

test("EMI calculation rejects invalid amounts and tenures", () => {
  assert.throws(() => calculateEmi(0, 5, 12), RangeError);
  assert.throws(() => calculateEmi(1000, -1, 12), RangeError);
  assert.throws(() => calculateEmi(1000, 5, 0), RangeError);
  assert.throws(() => calculateEmi(1000, 5, 1.5), RangeError);
});

test("date difference returns calendar units and absolute total days", () => {
  assert.deepEqual(calculateDateDifference("2024-01-31", "2024-02-29"), {
    years: 0,
    months: 1,
    days: 0,
    totalDays: 29,
  });
  assert.deepEqual(calculateDateDifference("2024-02-29", "2024-01-31"), {
    years: 0,
    months: 1,
    days: 0,
    totalDays: 29,
  });
  assert.throws(
    () => calculateDateDifference("2023-02-29", "2023-03-01"),
    RangeError,
  );
});

test("BS and AD converters match published date pairs in both directions", () => {
  assert.equal(bsToAd({ year: 2054, month: 11, day: 10 }), "1998-02-22");
  assert.deepEqual(adToBs("1998-02-22"), {
    year: 2054,
    month: 11,
    day: 10,
  });
  assert.equal(bsToAd({ year: 2081, month: 2, day: 32 }), "2024-06-14");
  assert.deepEqual(adToBs("2024-06-14"), {
    year: 2081,
    month: 2,
    day: 32,
  });
});

test("BS and AD converter enforces the published table boundaries", () => {
  assert.deepEqual(BS_AD_RANGE, {
    bsStart: "2000-01-01",
    bsEnd: "2090-12-30",
    adStart: "1943-04-14",
    adEnd: "2034-04-13",
  });
  assert.equal(bsToAd({ year: 2000, month: 1, day: 1 }), "1943-04-14");
  assert.deepEqual(adToBs("2034-04-13"), {
    year: 2090,
    month: 12,
    day: 30,
  });
  assert.equal(daysInBsMonth(2081, 2), 32);
  assert.throws(
    () => bsToAd({ year: 2091, month: 1, day: 1 }),
    RangeError,
  );
  assert.throws(
    () => bsToAd({ year: 2081, month: 2, day: 33 }),
    RangeError,
  );
  assert.throws(() => adToBs("1943-04-13"), RangeError);
});

test("password generator includes each selected character type", () => {
  const password = generatePassword(
    16,
    { lowercase: true, uppercase: true, numbers: true, symbols: true },
    (buffer) => buffer.fill(0),
  );

  assert.equal(password.length, 16);
  assert.match(password, /[a-z]/);
  assert.match(password, /[A-Z]/);
  assert.match(password, /[0-9]/);
  assert.match(password, /[!@#$%^&*()\-_=+\[\]{};:,.?]/);
});

test("password generator rejects invalid length and empty character sets", () => {
  assert.throws(
    () =>
      generatePassword(
        7,
        { lowercase: true, uppercase: false, numbers: false, symbols: false },
        (buffer) => buffer.fill(0),
      ),
    RangeError,
  );
  assert.throws(
    () =>
      generatePassword(
        12,
        { lowercase: false, uppercase: false, numbers: false, symbols: false },
        (buffer) => buffer.fill(0),
      ),
    RangeError,
  );
});
