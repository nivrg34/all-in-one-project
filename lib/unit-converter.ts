type UnitDefinition = {
  label: string;
  factor: number;
  offset?: number;
};

export const unitDefinitions = {
  length: {
    mm: { label: "Millimeters", factor: 0.001 },
    cm: { label: "Centimeters", factor: 0.01 },
    m: { label: "Meters", factor: 1 },
    km: { label: "Kilometers", factor: 1000 },
    in: { label: "Inches", factor: 0.0254 },
    ft: { label: "Feet", factor: 0.3048 },
    mi: { label: "Miles", factor: 1609.344 },
  },
  mass: {
    mg: { label: "Milligrams", factor: 0.000001 },
    g: { label: "Grams", factor: 0.001 },
    kg: { label: "Kilograms", factor: 1 },
    oz: { label: "Ounces", factor: 0.028349523125 },
    lb: { label: "Pounds", factor: 0.45359237 },
  },
  volume: {
    ml: { label: "Milliliters", factor: 0.001 },
    l: { label: "Liters", factor: 1 },
    gal: { label: "US gallons", factor: 3.785411784 },
  },
  temperature: {
    c: { label: "Celsius", factor: 1 },
    f: { label: "Fahrenheit", factor: 5 / 9, offset: -32 },
    k: { label: "Kelvin", factor: 1, offset: -273.15 },
  },
} satisfies Record<string, Record<string, UnitDefinition>>;

export type UnitCategory = keyof typeof unitDefinitions;
export type UnitOption = {
  value: string;
  label: string;
};

export const unitCategories: { value: UnitCategory; label: string }[] = [
  { value: "length", label: "Length" },
  { value: "mass", label: "Mass" },
  { value: "volume", label: "Volume" },
  { value: "temperature", label: "Temperature" },
];

export function getUnitOptions(category: UnitCategory): UnitOption[] {
  return Object.entries(unitDefinitions[category]).map(([value, unit]) => ({
    value,
    label: unit.label,
  }));
}

export function convertUnit(
  value: number,
  category: UnitCategory,
  fromUnit: string,
  toUnit: string,
): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("Value must be a finite number.");
  }

  const definitions = unitDefinitions[category] as Record<
    string,
    UnitDefinition
  >;
  const from = definitions[fromUnit];
  const to = definitions[toUnit];
  if (!from || !to) {
    throw new RangeError(`Unsupported ${category} unit.`);
  }

  const baseValue = (value + (from.offset ?? 0)) * from.factor;
  return baseValue / to.factor - (to.offset ?? 0);
}
