import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { readImageText } from "../src/image-text.ts";

const here = path.dirname(fileURLToPath(import.meta.url));

function fixture(name: string): Uint8Array {
  return new Uint8Array(readFileSync(path.join(here, "fixtures", `${name}.jpg`)));
}

describe("image text", () => {
  it("reads English text", async () => {
    assert.match((await readImageText(fixture("food-hunter"))) ?? "", /Food Hunter/);
  });

  it("reads Persian text in reading order", async () => {
    assert.match((await readImageText(fixture("persian-text"))) ?? "", /فروش ویژه زمستانی/);
  });
});
