import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Download, QrCode, Search, Trash2, X } from "lucide-react";
import QRCodeStyling from "qr-code-styling";
import { getQrOptions } from "../utils/qrOptions.js";
import { QR_TYPES } from "./Generator.jsx";

function QRCodeArtwork({ record, size, onReady }) {
  const container = useRef(null);
  const qrCode = useRef(null);

  useEffect(() => {
    const instance = new QRCodeStyling(
      getQrOptions({ payload: record.payload, ...record.settings, size }),
    );
    qrCode.current = instance;
    if (container.current) instance.append(container.current);
    onReady?.(instance);
    return () => {
      if (container.current) container.current.innerHTML = "";
      qrCode.current = null;
      onReady?.(null);
    };
  }, [record.id, size, onReady]);

  useEffect(() => {
    qrCode.current?.update(
      getQrOptions({ payload: record.payload, ...record.settings, size }),
    );
  }, [
    record.payload,
    record.settings.foreground,
    record.settings.background,
    record.settings.dotStyle,
    record.settings.cornerStyle,
    record.settings.logo,
    size,
  ]);

  return <div className="saved-qr-art" ref={container} aria-label="Saved QR code preview" />;
}

function formatCreatedDate(date) {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(parsedDate);
}

function SavedQrCard({ record, onDelete, onPreview }) {
  const qrCode = useRef(null);
  const [actionError, setActionError] = useState("");
  const handleQrReady = useCallback((instance) => {
    qrCode.current = instance;
  }, []);
  const typeLabel = QR_TYPES.find((type) => type.id === record.type)?.label || "QR code";

  const download = async (extension) => {
    if (record.logoError) return;
    if (!qrCode.current) {
      setActionError("This QR code is still loading. Try again in a moment.");
      return;
    }
    try {
      await qrCode.current.download({ name: "qlyro-qr-code", extension });
      setActionError("");
    } catch {
      setActionError(`Could not download the ${extension.toUpperCase()} QR code.`);
    }
  };

  return (
    <article className="saved-qr-card">
      <div className="saved-qr-card-top">
        <button
          type="button"
          className="saved-qr-preview-button"
          onClick={() => onPreview(record)}
          aria-label={`Preview ${record.name}`}
          disabled={Boolean(record.logoError)}
        >
          {record.logoError ? (
            <span className="saved-qr-unavailable">Logo unavailable</span>
          ) : (
            <QRCodeArtwork record={record} size={record.settings.size} onReady={handleQrReady} />
          )}
        </button>
        <button
          className="icon-button saved-qr-delete"
          type="button"
          onClick={() => onDelete(record.id)}
          aria-label={`Delete ${record.name}`}
          title="Delete QR code"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <h3 className="saved-qr-name" title={record.name}>{record.name}</h3>
      <div className="saved-qr-meta">
        <span className="saved-qr-type">{typeLabel}</span>
        <span className="saved-qr-date"><CalendarDays size={13} />{formatCreatedDate(record.createdAt)}</span>
      </div>
      {record.logoError && <p className="saved-qr-error" role="status">{record.logoError}</p>}
      {actionError && <p className="saved-qr-error" role="alert">{actionError}</p>}
      <div className="saved-qr-actions">
        <button
          type="button"
          className="button button-outline"
          onClick={() => download("png")}
          disabled={Boolean(record.logoError)}
        >
          <Download size={14} /> PNG
        </button>
        <button
          type="button"
          className="button button-outline"
          onClick={() => download("svg")}
          disabled={Boolean(record.logoError)}
        >
          <Download size={14} /> SVG
        </button>
      </div>
    </article>
  );
}

function PreviewDialog({ record, onClose }) {
  if (!record) return null;
  const typeLabel = QR_TYPES.find((type) => type.id === record.type)?.label || "QR code";
  return (
    <div
      className="dialog-backdrop saved-qr-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="saved-qr-dialog" role="dialog" aria-modal="true" aria-labelledby="saved-qr-dialog-title">
        <button className="icon-button saved-qr-dialog-close" type="button" onClick={onClose} aria-label="Close preview">
          <X size={18} />
        </button>
        <p className="eyebrow">SAVED QR CODE · {typeLabel.toUpperCase()}</p>
        <h2 id="saved-qr-dialog-title">{record.name}</h2>
        <p className="saved-qr-dialog-date">Created {formatCreatedDate(record.createdAt)}</p>
        <div className="saved-qr-dialog-art">
          <QRCodeArtwork record={record} size={260} />
        </div>
      </section>
    </div>
  );
}

function SavedQrCodes({ records, loading, error, onDelete, onClearError }) {
  const [search, setSearch] = useState("");
  const [previewRecord, setPreviewRecord] = useState(null);
  const normalizedSearch = search.trim().toLowerCase();
  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const typeLabel = QR_TYPES.find((type) => type.id === record.type)?.label || "";
        return `${record.name} ${record.payload} ${typeLabel}`.toLowerCase().includes(normalizedSearch);
      }),
    [records, normalizedSearch],
  );

  return (
    <section className="saved-codes-section" id="my-qr-codes">
      <div className="container">
        <div className="saved-codes-heading">
          <div>
            <p className="eyebrow">YOUR QR LIBRARY</p>
            <div className="saved-codes-title-row">
              <h2>My QR codes</h2>
              <span className="saved-codes-count">{records.length}</span>
            </div>
          </div>
          <label className="saved-codes-search">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onInput={onClearError}
              placeholder="Search your saved codes"
              aria-label="Search saved QR codes"
            />
          </label>
        </div>
        {error && <p className="saved-codes-error" role="alert">{error}</p>}
        {loading ? (
          <div className="saved-codes-empty"><p>Loading your saved codes…</p></div>
        ) : records.length === 0 ? (
          <div className="saved-codes-empty">
            <span className="saved-codes-empty-icon"><QrCode size={24} /></span>
            <h3>Your QR library starts here.</h3>
            <p>Save a QR code from the studio and it’ll be ready whenever you need it.</p>
            <a className="button button-dark" href="#generator">Create a QR code</a>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="saved-codes-empty saved-codes-no-results">
            <h3>No matching QR codes.</h3>
            <p>Try a different name, QR type, or bit of content.</p>
          </div>
        ) : (
          <div className="saved-codes-grid">
            {filteredRecords.map((record) => (
              <SavedQrCard
                key={record.id}
                record={record}
                onDelete={onDelete}
                onPreview={setPreviewRecord}
              />
            ))}
          </div>
        )}
      </div>
      <PreviewDialog record={previewRecord} onClose={() => setPreviewRecord(null)} />
    </section>
  );
}

export default SavedQrCodes;
