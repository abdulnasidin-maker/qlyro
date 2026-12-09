import test from "node:test";
import assert from "node:assert/strict";
import { getQrOptions } from "../src/utils/qrOptions.js";

const baseOptions = {
  payload: "https://qlyro.com",
  foreground: "#111827",
  background: "#ffffff",
  dotStyle: "rounded",
  cornerStyle: "extra-rounded",
  size: 220,
};

test("uses high error correction and a modest embedded logo when branding is enabled", () => {
  const options = getQrOptions({ ...baseOptions, logo: "data:image/png;base64,logo" });

  assert.equal(options.qrOptions.errorCorrectionLevel, "H");
  assert.equal(options.imageOptions.imageSize, 0.2);
  assert.equal(options.imageOptions.hideBackgroundDots, true);
  assert.equal(options.imageOptions.saveAsBlob, true);
});

test("applies the selected QR colors, styles, and size", () => {
  const options = getQrOptions({ ...baseOptions, logo: "" });

  assert.equal(options.qrOptions.errorCorrectionLevel, "M");
  assert.equal(options.width, 220);
  assert.equal(options.height, 220);
  assert.equal(options.dotsOptions.type, "rounded");
  assert.equal(options.cornersSquareOptions.type, "extra-rounded");
  assert.equal(options.dotsOptions.color, "#111827");
  assert.equal(options.backgroundOptions.color, "#ffffff");
});
