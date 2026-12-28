import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PaddleOcrService } from "ppu-paddle-ocr";

const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL_DIR = path.resolve(here, "../assets/ocr");

export const OCR_MODELS = {
  detection: path.join(MODEL_DIR, "PP-OCRv5_mobile_det_infer.onnx"),
  recognition: path.join(MODEL_DIR, "arabic_PP-OCRv5_mobile_rec_infer.onnx"),
  charactersDictionary: path.join(MODEL_DIR, "ppocrv5_arabic_dict.txt"),
};

let service: Promise<PaddleOcrService> | null = null;
let queue: Promise<unknown> = Promise.resolve();

async function startService(): Promise<PaddleOcrService> {
  for (const file of Object.values(OCR_MODELS)) {
    if (!existsSync(file)) {
      throw new Error(`missing OCR model ${path.basename(file)}`);
    }
  }
  const { PaddleOcrService: Service } = await import("ppu-paddle-ocr");
  const instance = new Service({ model: { ...OCR_MODELS } });
  await instance.initialize();
  return instance;
}

const ARABIC_LETTER = /[\u0620-\u064a\u066e-\u06d3]/;
const LTR_RUN = /[A-Za-z\p{N}]+(?:[.,:/_@&+'-][A-Za-z\p{N}]+)*/gu;

function reverse(text: string): string {
  return [...text].reverse().join("");
}

/** The Arabic-script model returns lines in visual left-to-right order. */
function toReadingOrder(text: string): string {
  const letters = text.match(/\p{L}/gu) ?? [];
  const arabic = letters.filter((letter) => ARABIC_LETTER.test(letter)).length;
  if (arabic * 2 <= letters.length) {
    return text;
  }
  return reverse(text).replace(LTR_RUN, reverse);
}

function normalize(text: string): string {
  return toReadingOrder(text)
    .replace(/[\u064a\u0649]/g, "\u06cc")
    .replace(/\u0643/g, "\u06a9")
    .trim();
}

async function recognize(bytes: Uint8Array): Promise<string | null> {
  try {
    service ??= startService();
    const ocr = await service;
    const image = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const result = await ocr.recognize(image, { flatten: true, strategy: "per-box", noCache: true });
    return result.results
      .map((item) => normalize(item.text))
      .filter(Boolean)
      .join("\n");
  } catch (error) {
    console.error(`OCR failed: ${error instanceof Error ? error.message : String(error)}`);
    service = null;
    return null;
  }
}

/** Reads English and Persian text from a story image. Returns null when OCR is unavailable. */
export function readImageText(bytes: Uint8Array): Promise<string | null> {
  const result = queue.then(() => recognize(bytes));
  queue = result;
  return result;
}
