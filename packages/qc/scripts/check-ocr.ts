import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readImageText } from "../src/image-text.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const sample = readFileSync(path.join(here, "../test/fixtures/site-siavision.jpg"));
const text = await readImageText(sample);
if (!text?.includes("siavisioncctv.com")) {
  console.error("OCR check failed");
  process.exit(1);
}
console.log("OCR check passed");
process.exit(0);
