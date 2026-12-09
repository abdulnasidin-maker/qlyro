import test from "node:test";
import assert from "node:assert/strict";
import { MAX_LOGO_FILE_SIZE, detectLogoMimeType, validateLogoFile } from "../src/utils/logoImage.js";

const signatures = {
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/webp": [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50],
};

test("detects supported logo image formats", () => {
  for (const [mime, signature] of Object.entries(signatures)) {
    assert.equal(detectLogoMimeType(Uint8Array.from(signature)), mime);
    assert.equal(validateLogoFile({ size: 12, type: mime }, Uint8Array.from(signature)), mime);
  }
});

test("rejects unsupported, mismatched, and oversized logo files", () => {
  assert.throws(() => validateLogoFile({ size: 20, type: "image/svg+xml" }, new Uint8Array(12)), /valid PNG, JPEG, or WebP/);
  assert.throws(
    () => validateLogoFile({ size: 12, type: "image/jpeg" }, Uint8Array.from(signatures["image/png"])),
    /valid PNG, JPEG, or WebP/,
  );
  assert.throws(
    () => validateLogoFile({ size: MAX_LOGO_FILE_SIZE + 1, type: "image/png" }, Uint8Array.from(signatures["image/png"])),
    /2 MB or smaller/,
  );
});
