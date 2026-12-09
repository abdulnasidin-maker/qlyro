import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Globe2,
  ImagePlus,
  Mail,
  MessageCircle,
  Phone,
  Share2,
  Type,
  UserRound,
  Wifi,
  X,
} from "lucide-react";
import QRCodeStyling from "qr-code-styling";
import { buildPayload } from "../utils/qrPayload.js";
import { readLogoDataUrl } from "../utils/logoImage.js";
import { getQrOptions } from "../utils/qrOptions.js";

export const QR_TYPES = [
  { id: "text", label: "Text", icon: Type },
  { id: "website", label: "Website", icon: Globe2 },
  { id: "wifi", label: "Wi-Fi", icon: Wifi },
  { id: "contact", label: "Contact", icon: UserRound },
  { id: "email", label: "Email", icon: Mail },
  { id: "phone", label: "Phone", icon: Phone },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
];

const initialValues = {
  text: "Everything, one scan.",
  website: "https://qlyro.com",
  ssid: "",
  password: "",
  security: "WPA",
  name: "",
  contactPhone: "",
  contactEmail: "",
  organization: "",
  email: "",
  subject: "",
  message: "",
  phone: "",
  whatsapp: "",
  whatsappMessage: "",
};

const DOT_STYLES = [
  ["Square", "square"],
  ["Dots", "dots"],
  ["Rounded", "rounded"],
  ["Classy", "classy"],
  ["Classy rounded", "classy-rounded"],
  ["Extra rounded", "extra-rounded"],
];
const CORNER_STYLES = [
  ["Square", "square"],
  ["Rounded", "extra-rounded"],
  ["Dot", "dot"],
];

function hasScannableContrast(foreground, background) {
  const luminance = (color) => {
    const channels = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16) / 255);
    const linear = channels.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };

  const dark = luminance(foreground);
  const light = luminance(background);
  return dark < light && (light + 0.05) / (dark + 0.05) >= 4.5;
}

function Field({ label, children, className = "" }) {
  return (
    <label className={`form-field ${className}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Generator({ onSave }) {
  const [type, setType] = useState("website");
  const [values, setValues] = useState(initialValues);
  const [payload, setPayload] = useState("https://qlyro.com");
  const [foreground, setForeground] = useState("#111827");
  const [background, setBackground] = useState("#ffffff");
  const [dotStyle, setDotStyle] = useState("rounded");
  const [cornerStyle, setCornerStyle] = useState("extra-rounded");
  const [size, setSize] = useState(220);
  const [logo, setLogo] = useState("");
  const [logoName, setLogoName] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [saveName, setSaveName] = useState("");
  const qrContainer = useRef(null);
  const qrCode = useRef(null);
  const logoInput = useRef(null);
  const readableColors = hasScannableContrast(foreground, background);

  useEffect(() => {
    qrCode.current = new QRCodeStyling(
      getQrOptions({ payload, foreground, background, dotStyle, cornerStyle, size, logo }),
    );
    if (qrContainer.current) qrCode.current.append(qrContainer.current);
    return () => {
      if (qrContainer.current) qrContainer.current.innerHTML = "";
    };
  }, []);

  useEffect(() => {
    qrCode.current?.update(
      getQrOptions({ payload, foreground, background, dotStyle, cornerStyle, size, logo }),
    );
  }, [payload, foreground, background, dotStyle, cornerStyle, size, logo]);

  const updateValue = (key) => (event) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    setError("");
  };

  const uploadLogo = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const imageData = await readLogoDataUrl(file);
      setLogo(imageData);
      setLogoName(file.name);
      setError("");
    } catch (logoError) {
      setError(logoError.message);
    } finally {
      input.value = "";
    }
  };

  const removeLogo = () => {
    setLogo("");
    setLogoName("");
    setError("");
    if (logoInput.current) logoInput.current.value = "";
  };

  const generate = (event) => {
    event.preventDefault();
    try {
      setPayload(buildPayload(type, values));
      setError("");
    } catch (generationError) {
      setError(generationError.message);
    }
  };

  const saveQrCode = async (event) => {
    event.preventDefault();
    const name = saveName.trim();
    if (!name) {
      setError("Enter a name for this QR code.");
      return;
    }

    try {
      await onSave({
        name,
        type,
        payload,
        settings: { foreground, background, dotStyle, cornerStyle, size, logo },
      });
      setShowSaveForm(false);
      setSaveName("");
      setError("");
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const download = async (extension) => {
    if (!readableColors) return;
    try {
      await qrCode.current?.download({ name: "qlyro-qr-code", extension });
      setError("");
    } catch {
      setError(`Could not download the ${extension.toUpperCase()} QR code. Please try again.`);
    }
  };

  const copyPayload = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Could not copy to clipboard. Check your browser permissions.");
    }
  };

  return (
    <div className="generator-card">
      <div className="generator-form">
        <div className="generator-card-heading">
          <span className="step-number">01</span>
          <div><h3>Choose a destination</h3><p>What should your QR code open?</p></div>
        </div>
        <div className="type-selector" role="tablist" aria-label="QR code type">
          {QR_TYPES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`type-option${type === id ? " is-active" : ""}`}
              type="button"
              role="tab"
              aria-selected={type === id}
              onClick={() => { setType(id); setError(""); }}
            >
              <Icon size={16} strokeWidth={1.8} /><span>{label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={generate}>
          <div className="fields-grid">
            {type === "text" && (
              <Field label="Your text" className="field-full">
                <textarea value={values.text} onChange={updateValue("text")} placeholder="Add a message..." rows={4} />
              </Field>
            )}
            {type === "website" && (
              <Field label="Website URL" className="field-full">
                <div className="input-with-icon"><Globe2 size={17} /><input value={values.website} onChange={updateValue("website")} placeholder="https://yourwebsite.com" inputMode="url" /></div>
              </Field>
            )}
            {type === "wifi" && (
              <>
                <Field label="Network name (SSID)" className="field-full"><input value={values.ssid} onChange={updateValue("ssid")} placeholder="e.g. Studio Wi-Fi" /></Field>
                <Field label="Security">
                  <select value={values.security} onChange={updateValue("security")}><option>WPA</option><option>WEP</option><option>None</option></select>
                </Field>
                {values.security !== "None" && <Field label="Password"><input value={values.password} onChange={updateValue("password")} placeholder="Network password" type="password" /></Field>}
              </>
            )}
            {type === "contact" && (
              <>
                <Field label="Full name"><input value={values.name} onChange={updateValue("name")} placeholder="Jamie Parker" autoComplete="name" /></Field>
                <Field label="Organization"><input value={values.organization} onChange={updateValue("organization")} placeholder="Company (optional)" autoComplete="organization" /></Field>
                <Field label="Phone number"><input value={values.contactPhone} onChange={updateValue("contactPhone")} placeholder="+1 555 123 4567" inputMode="tel" /></Field>
                <Field label="Email address"><input value={values.contactEmail} onChange={updateValue("contactEmail")} placeholder="you@example.com" inputMode="email" /></Field>
              </>
            )}
            {type === "email" && (
              <>
                <Field label="Email address" className="field-full"><input value={values.email} onChange={updateValue("email")} placeholder="hello@example.com" inputMode="email" /></Field>
                <Field label="Subject"><input value={values.subject} onChange={updateValue("subject")} placeholder="What's this about?" /></Field>
                <Field label="Message"><input value={values.message} onChange={updateValue("message")} placeholder="Optional message" /></Field>
              </>
            )}
            {type === "phone" && (
              <Field label="Phone number" className="field-full"><input value={values.phone} onChange={updateValue("phone")} placeholder="+1 555 123 4567" inputMode="tel" /></Field>
            )}
            {type === "whatsapp" && (
              <>
                <Field label="WhatsApp number" className="field-full"><input value={values.whatsapp} onChange={updateValue("whatsapp")} placeholder="Country code + number, e.g. +1 555 123 4567" inputMode="tel" /></Field>
                <Field label="Pre-filled message" className="field-full"><input value={values.whatsappMessage} onChange={updateValue("whatsappMessage")} placeholder="Hi! I found you through your QR code." /></Field>
              </>
            )}
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-lime generate-button" type="submit">Generate QR code <ArrowIcon /></button>
        </form>

        <div className="customize">
          <div className="customize-title"><span className="step-number">02</span><div><h3>Make it yours</h3><p>Pick a color combination.</p></div></div>
          <div className="color-controls">
            <label className="color-control">
              <span className="color-swatch" style={{ backgroundColor: foreground }}><input aria-label="Foreground color" type="color" value={foreground} onChange={(event) => setForeground(event.target.value)} /></span>
              <span><strong>Foreground</strong><small>{foreground.toUpperCase()}</small></span>
            </label>
            <span className="color-divider" />
            <label className="color-control">
              <span className="color-swatch color-swatch-light" style={{ backgroundColor: background }}><input aria-label="Background color" type="color" value={background} onChange={(event) => setBackground(event.target.value)} /></span>
              <span><strong>Background</strong><small>{background.toUpperCase()}</small></span>
            </label>
          </div>
          <div className="customize-settings">
            <label className="style-control">
              <span>Dot style</span>
              <select value={dotStyle} onChange={(event) => setDotStyle(event.target.value)} aria-label="Dot style">
                {DOT_STYLES.map(([label, value]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </label>
            <label className="style-control">
              <span>Corner style</span>
              <select value={cornerStyle} onChange={(event) => setCornerStyle(event.target.value)} aria-label="Corner style">
                {CORNER_STYLES.map(([label, value]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </label>
            <div className="size-control">
              <div className="size-control-heading">
                <label htmlFor="qr-size">QR size</label>
                <output htmlFor="qr-size">{size} px</output>
              </div>
              <input
                id="qr-size"
                aria-label="QR size"
                type="range"
                min="160"
                max="360"
                step="20"
                value={size}
                onChange={(event) => setSize(Number(event.target.value))}
              />
            </div>
            <div className="logo-control">
              <div className="logo-control-copy">
                {logo ? <img src={logo} alt="" className="logo-thumbnail" /> : <span className="logo-upload-icon"><ImagePlus size={17} /></span>}
                <span><strong>Center logo</strong><small>PNG, JPEG or WebP · max 2 MB · 2048 px</small></span>
              </div>
              <input
                ref={logoInput}
                className="visually-hidden"
                type="file"
                accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                aria-label="Upload logo image"
                onChange={uploadLogo}
              />
              <button
                type="button"
                className="button button-outline logo-upload-button"
                onClick={() => logoInput.current?.click()}
              >
                <ImagePlus size={15} /> {logo ? "Replace logo" : "Upload logo"}
              </button>
              {logo && (
                <button type="button" className="icon-button remove-logo-button" onClick={removeLogo} aria-label="Remove logo" title="Remove logo">
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <aside className="preview-panel">
        <div className="preview-topline"><span>LIVE PREVIEW</span><span className="preview-live"><i /> READY</span></div>
        <div className="qr-stage">
          <div className="qr-canvas" ref={qrContainer} aria-label="Generated QR code preview" />
          <div className="qr-corner qr-corner-tl" /><div className="qr-corner qr-corner-tr" />
          <div className="qr-corner qr-corner-bl" /><div className="qr-corner qr-corner-br" />
        </div>
        <p className="preview-caption">Scan it. It just works.</p>
        <p className="preview-subcaption">Static QR code · ready to share</p>
        {!readableColors && (
          <p className="contrast-warning" role="status">
            Choose a darker foreground and lighter background for reliable scanning and downloads.
          </p>
        )}
        <div className="preview-actions">
          <button className="button button-dark download-button" type="button" aria-label="Download QR code as PNG" disabled={!readableColors} onClick={() => download("png")}><Download size={16} /> PNG</button>
          <button className="button button-outline download-button" type="button" aria-label="Download QR code as SVG" disabled={!readableColors} onClick={() => download("svg")}><Download size={16} /> SVG</button>
          <button className="icon-button copy-button" type="button" onClick={copyPayload} aria-label="Copy QR content" title="Copy QR content">{copied ? <Check size={17} /> : <Copy size={17} />}</button>
        </div>
        <button
          className="button button-lime save-qr-trigger"
          type="button"
          disabled={!readableColors}
          onClick={() => {
            const typeLabel = QR_TYPES.find((qrType) => qrType.id === type)?.label || "QR";
            setSaveName(`${typeLabel} QR code`);
            setShowSaveForm(true);
            setError("");
          }}
        >
          Save QR code
        </button>
        {showSaveForm && (
          <form className="save-qr-form" onSubmit={saveQrCode}>
            <label htmlFor="saved-qr-name">Give this QR code a name</label>
            <input
              id="saved-qr-name"
              value={saveName}
              onChange={(event) => setSaveName(event.target.value)}
              maxLength={60}
              autoFocus
            />
            <div className="save-qr-form-actions">
              <button className="button button-dark" type="submit">Save to My QR codes</button>
              <button className="button button-outline" type="button" onClick={() => setShowSaveForm(false)}>Cancel</button>
            </div>
          </form>
        )}
        <div className="privacy-note"><Share2 size={14} /> Your QR code is created right here in your browser.</div>
      </aside>
    </div>
  );
}

function ArrowIcon() {
  return <span aria-hidden="true" className="arrow-icon">↗</span>;
}

export default Generator;
