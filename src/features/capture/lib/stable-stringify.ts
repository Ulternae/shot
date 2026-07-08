type StableValue =
  | boolean
  | null
  | number
  | string
  | StableValue[]
  | { [key: string]: StableValue | undefined };

const stableStringify = (value: StableValue): string => {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }

  const entries = Object.entries(value)
    .filter((entry): entry is [string, StableValue] => entry[1] !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));

  return `{${entries
    .map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`)
    .join(",")}}`;
};

export { stableStringify };
export type { StableValue };
