function required(values, key, label) {
  const value = values[key].trim();
  if (!value) throw new Error(`${label} is required.`);
  return value;
}

function escapeVCard(value) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\r\n|\r|\n/g, "\\n");
}

function validatePhone(value, label) {
  if (!/^\+?[\d().\-\s]+$/.test(value) || !/\d/.test(value)) {
    throw new Error(`Enter a valid ${label.toLowerCase()}.`);
  }
  return value;
}

export function buildPayload(type, values) {
  switch (type) {
    case "text":
      return required(values, "text", "Text");
    case "website": {
      const website = required(values, "website", "Website");
      const normalized = /^https?:\/\//i.test(website) ? website : `https://${website}`;
      try {
        const url = new URL(normalized);
        if (!url.hostname || !["http:", "https:"].includes(url.protocol)) throw new Error();
      } catch {
        throw new Error("Enter a valid website address.");
      }
      return normalized;
    }
    case "wifi": {
      const ssid = required(values, "ssid", "Network name");
      const security = values.security === "None" ? "nopass" : values.security;
      const password = values.security === "None" ? "" : required(values, "password", "Password");
      const escapeWifi = (value) => value.replace(/([\\;,":])/g, "\\$1");
      return `WIFI:T:${security};S:${escapeWifi(ssid)};${password ? `P:${escapeWifi(password)};` : ""}H:false;;`;
    }
    case "contact": {
      const name = required(values, "name", "Name");
      const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escapeVCard(name)}`];
      if (values.organization.trim()) lines.push(`ORG:${escapeVCard(values.organization.trim())}`);
      if (values.contactPhone.trim()) {
        lines.push(`TEL;TYPE=CELL:${validatePhone(values.contactPhone.trim(), "phone number")}`);
      }
      if (values.contactEmail.trim()) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail.trim())) {
          throw new Error("Enter a valid email address.");
        }
        lines.push(`EMAIL:${values.contactEmail.trim()}`);
      }
      lines.push("END:VCARD");
      return lines.join("\n");
    }
    case "email": {
      const email = required(values, "email", "Email address");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
      const query = new URLSearchParams();
      if (values.subject.trim()) query.set("subject", values.subject.trim());
      if (values.message.trim()) query.set("body", values.message.trim());
      const queryString = query.toString();
      return `mailto:${email}${queryString ? `?${queryString}` : ""}`;
    }
    case "phone": {
      const phone = validatePhone(required(values, "phone", "Phone number"), "phone number");
      return `tel:${phone}`;
    }
    case "whatsapp": {
      const input = required(values, "whatsapp", "WhatsApp number");
      if (!/^\+?[\d().\-\s]+$/.test(input)) throw new Error("Enter a valid WhatsApp number.");
      const number = input.replace(/[^\d]/g, "");
      if (number.length < 7 || number.length > 15) throw new Error("Use a number with country code (7–15 digits).");
      const query = values.whatsappMessage.trim()
        ? `?text=${encodeURIComponent(values.whatsappMessage.trim())}`
        : "";
      return `https://wa.me/${number}${query}`;
    }
    default:
      throw new Error("Choose a QR code type.");
  }
}
