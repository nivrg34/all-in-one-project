"use client";

import {
  useCallback,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
} from "react";

type InputStoreEntry = {
  value: unknown;
  loaded: boolean;
  listeners: Set<() => void>;
};

const inputStores = new Map<string, InputStoreEntry>();

function getStoreEntry(key: string, initialValue: unknown): InputStoreEntry {
  let entry = inputStores.get(key);
  if (!entry) {
    entry = {
      value: initialValue,
      loaded: false,
      listeners: new Set(),
    };
    inputStores.set(key, entry);
  }
  return entry;
}

function subscribeToInputs<T>(
  key: string,
  toolId: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
  listener: () => void,
): () => void {
  const entry = getStoreEntry(key, initialValue);
  entry.listeners.add(listener);

  if (!entry.loaded) {
    entry.loaded = true;
    try {
      const savedValue = window.localStorage.getItem(key);
      if (savedValue !== null) {
        const parsedValue: unknown = JSON.parse(savedValue);
        if (isValid(parsedValue)) {
          entry.value = parsedValue;
        } else {
          console.warn(`Ignoring invalid saved inputs for "${toolId}".`);
        }
      }
    } catch (error) {
      console.error(`Could not restore saved inputs for "${toolId}".`, error);
    }

    for (const subscriber of entry.listeners) subscriber();
  }

  return () => entry.listeners.delete(listener);
}

function getInputSnapshot<T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
): T {
  const savedValue = inputStores.get(key)?.value;
  return isValid(savedValue) ? savedValue : initialValue;
}

export function isDateInputValue(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value === "") return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return (
    Number.isFinite(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
}

export function usePersistedInputs<T>(
  toolId: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] {
  const key = `handy-tools:inputs:${toolId}`;
  const subscribe = useCallback(
    (listener: () => void) =>
      subscribeToInputs(key, toolId, initialValue, isValid, listener),
    [initialValue, isValid, key, toolId],
  );
  const getSnapshot = useCallback(
    () => getInputSnapshot(key, initialValue, isValid),
    [initialValue, isValid, key],
  );
  const value = useSyncExternalStore(subscribe, getSnapshot, () => initialValue);

  const updateValue = useCallback<Dispatch<SetStateAction<T>>>(
    (action) => {
      const entry = getStoreEntry(key, initialValue);
      const currentValue = isValid(entry.value) ? entry.value : initialValue;
      const nextValue =
        typeof action === "function"
          ? (action as (previousValue: T) => T)(currentValue)
          : action;
      entry.value = nextValue;
      entry.loaded = true;

      try {
        window.localStorage.setItem(key, JSON.stringify(nextValue));
      } catch (error) {
        console.error(`Could not save inputs for "${toolId}".`, error);
      }

      for (const listener of entry.listeners) listener();
    },
    [initialValue, isValid, key, toolId],
  );

  return [value, updateValue];
}
