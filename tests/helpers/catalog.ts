import { readFileSync } from "node:fs";
export function fixtureCsv(url: string) {
  return readFileSync("public" + url.split("?")[0], "utf8");
}
