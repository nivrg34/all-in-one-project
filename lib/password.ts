export type PasswordOptions = {
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
};

export type FillRandomBytes = (buffer: Uint8Array) => void;

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

const secureRandomBytes: FillRandomBytes = (buffer) => {
  globalThis.crypto.getRandomValues(buffer);
};

export function generatePassword(
  length: number,
  options: PasswordOptions,
  fillRandomBytes: FillRandomBytes = secureRandomBytes,
): string {
  if (
    !Number.isInteger(length) ||
    length < MIN_PASSWORD_LENGTH ||
    length > MAX_PASSWORD_LENGTH
  ) {
    throw new RangeError(
      `Password length must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH}.`,
    );
  }

  const characterSets = [
    options.lowercase ? "abcdefghijklmnopqrstuvwxyz" : "",
    options.uppercase ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "",
    options.numbers ? "0123456789" : "",
    options.symbols ? "!@#$%^&*()-_=+[]{};:,.?" : "",
  ].filter((set) => set.length > 0);

  if (characterSets.length === 0) {
    throw new RangeError("Select at least one character type.");
  }
  if (length < characterSets.length) {
    throw new RangeError(
      "Password length must be at least the number of selected character types.",
    );
  }

  const allCharacters = characterSets.join("");
  const passwordCharacters = characterSets.map((set) =>
    set[randomIndex(set.length, fillRandomBytes)],
  );
  while (passwordCharacters.length < length) {
    passwordCharacters.push(
      allCharacters[randomIndex(allCharacters.length, fillRandomBytes)],
    );
  }

  for (let index = passwordCharacters.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1, fillRandomBytes);
    [passwordCharacters[index], passwordCharacters[swapIndex]] = [
      passwordCharacters[swapIndex],
      passwordCharacters[index],
    ];
  }

  return passwordCharacters.join("");
}

function randomIndex(maxExclusive: number, fillRandomBytes: FillRandomBytes) {
  const acceptanceLimit = 256 - (256 % maxExclusive);
  const randomByte = new Uint8Array(1);
  do {
    fillRandomBytes(randomByte);
  } while (randomByte[0] >= acceptanceLimit);
  return randomByte[0] % maxExclusive;
}
