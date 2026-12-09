import test from "node:test";
import assert from "node:assert/strict";
import { toStoredQrRecord } from "../src/utils/savedQrStorage.js";

test("stores logo references in saved records instead of base64 image data", () => {
  const logo = "data:image/png;base64,very-large-image-data";
  const stored = toStoredQrRecord({
    id: "qr-one",
    name: "Brand QR",
    settings: { foreground: "#111827", background: "#ffffff", logo },
  });

  assert.equal(stored.logoKey, "qr-one");
  assert.deepEqual(stored.settings, { foreground: "#111827", background: "#ffffff" });
  assert.equal(JSON.stringify(stored).includes("base64"), false);
});

test("stores no logo key for QR codes without a logo", () => {
  const stored = toStoredQrRecord({
    id: "qr-two",
    name: "Text QR",
    settings: { foreground: "#111827", background: "#ffffff", logo: "" },
  });

  assert.equal(stored.logoKey, null);
});
