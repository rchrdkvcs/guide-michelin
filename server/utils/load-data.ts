import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const cache = new Map<string, unknown[]>();

function readData(filename: string): string {
  // Production builds carry gzipped datasets next to the server entry (see nuxt.config.ts).
  const bundled = fileURLToPath(new URL(`./data/${filename}.gz`, import.meta.url));
  if (existsSync(bundled)) {
    return gunzipSync(readFileSync(bundled)).toString("utf-8");
  }

  return readFileSync(resolve(process.cwd(), "server/data", filename), "utf-8");
}

export function loadJsonl<T>(filename: string): T[] {
  if (cache.has(filename)) {
    return cache.get(filename) as T[];
  }

  const raw = readData(filename);
  const records = raw
    .split("\n")
    .filter((line: string) => line.trim().length > 0)
    .map((line: string) => JSON.parse(line) as T);

  cache.set(filename, records);
  return records;
}

export function loadJson<T>(filename: string): T {
  const key = `__json__${filename}`;
  if (cache.has(key)) {
    return cache.get(key) as T;
  }

  const raw = readData(filename);
  const data = JSON.parse(raw) as T;

  cache.set(key, data as unknown[]);
  return data;
}
