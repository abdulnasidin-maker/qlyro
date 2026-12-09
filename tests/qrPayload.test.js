import test from "node:test";
import assert from "node:assert/strict";
import { buildPayload } from "../src/utils/qrPayload.js";

test("builds text and normalized website QR payloads", () => {
  assert.equal(buildPayload("text", { text: "  Hello, Qlyro!  " }), "Hello, Qlyro!");
  assert.equal(buildPayload("website", { website: "example.com/path" }), "https://example.com/path");
  assert.equal(buildPayload("website", { website: "https://localhost:3000" }), "https://localhost:3000");
});

test("builds escaped Wi-Fi payloads with and without a password", () => {
  assert.equal(
    buildPayload("wifi", { ssid: "Cafe; North", security: "WPA", password: "p:a,ss" }),
    "WIFI:T:WPA;S:Cafe\\; North;P:p\\:a\\,ss;H:false;;",
  );
  assert.equal(
    buildPayload("wifi", { ssid: "Guest", security: "None", password: "" }),
    "WIFI:T:nopass;S:Guest;H:false;;",
  );
});

test("builds an escaped vCard contact payload", () => {
  assert.equal(
    buildPayload("contact", {
      name: "Jamie Parker",
      organization: "Qlyro, Inc",
      contactPhone: "+1 415 555 0134",
      contactEmail: "jamie@example.com",
    }),
    "BEGIN:VCARD\nVERSION:3.0\nFN:Jamie Parker\nORG:Qlyro\\, Inc\nTEL;TYPE=CELL:+1 415 555 0134\nEMAIL:jamie@example.com\nEND:VCARD",
  );
});

test("escapes carriage returns and line feeds in vCard values", () => {
  const payload = buildPayload("contact", {
    name: "Jamie\r\nEMAIL:injected@example.com",
    organization: "",
    contactPhone: "",
    contactEmail: "",
  });

  assert.equal(
    payload,
    "BEGIN:VCARD\nVERSION:3.0\nFN:Jamie\\nEMAIL:injected@example.com\nEND:VCARD",
  );
});

test("builds email, phone, and WhatsApp URI payloads", () => {
  assert.equal(
    buildPayload("email", { email: "hello@example.com", subject: "Hello there", message: "Scan & say hi" }),
    "mailto:hello@example.com?subject=Hello+there&body=Scan+%26+say+hi",
  );
  assert.equal(buildPayload("phone", { phone: "+1 415 555 0134" }), "tel:+1 415 555 0134");
  assert.equal(
    buildPayload("whatsapp", { whatsapp: "+1 (415) 555-0134", whatsappMessage: "Hello Qlyro" }),
    "https://wa.me/14155550134?text=Hello%20Qlyro",
  );
});

test("rejects missing required fields and malformed destinations", () => {
  assert.throws(() => buildPayload("text", { text: " " }), /Text is required/);
  assert.throws(() => buildPayload("website", { website: "not a url" }), /valid website/);
  assert.throws(() => buildPayload("wifi", { ssid: "Guest", security: "WPA", password: " " }), /Password is required/);
  assert.throws(() => buildPayload("contact", { name: "" }), /Name is required/);
  assert.throws(() => buildPayload("email", { email: "invalid" }), /valid email/);
  assert.throws(() => buildPayload("phone", { phone: "call me" }), /valid phone number/);
  assert.throws(() => buildPayload("whatsapp", { whatsapp: "letters1234567" }), /valid WhatsApp number/);
});
