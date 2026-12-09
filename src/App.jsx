import React, { useEffect, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import Generator from "./components/Generator.jsx";
import Features from "./components/Features.jsx";
import Footer from "./components/Footer.jsx";
import Logo from "./components/Logo.jsx";
import SavedQrCodes from "./components/SavedQrCodes.jsx";
import { deleteSavedQrCode, loadSavedQrCodes, persistSavedQrCode } from "./utils/savedQrStorage.js";

function createQrId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `qlyro-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function App() {
  const [showLoginNotice, setShowLoginNotice] = useState(false);
  const [savedQrCodes, setSavedQrCodes] = useState([]);
  const [savedQrLoading, setSavedQrLoading] = useState(true);
  const [savedQrError, setSavedQrError] = useState("");

  useEffect(() => {
    let active = true;
    loadSavedQrCodes()
      .then((records) => {
        if (active) setSavedQrCodes(records);
      })
      .catch((storageError) => {
        if (active) setSavedQrError(storageError.message);
      })
      .finally(() => {
        if (active) setSavedQrLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveQrCode = async (qrCode) => {
    const record = {
      ...qrCode,
      id: createQrId(),
      createdAt: new Date().toISOString(),
    };
    await persistSavedQrCode(record);
    setSavedQrCodes((current) => [record, ...current]);
    setSavedQrError("");
  };

  const deleteQrCode = async (id) => {
    try {
      const cleanupWarning = await deleteSavedQrCode(id);
      setSavedQrCodes((current) => current.filter((record) => record.id !== id));
      setSavedQrError(cleanupWarning);
    } catch (storageError) {
      setSavedQrError(storageError.message);
    }
  };

  return (
    <>
      <header className="site-header">
        <nav className="nav container" aria-label="Main navigation">
          <a className="brand-link" href="#home" aria-label="Qlyro home">
            <Logo />
          </a>
          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#pricing">Pricing</a>
            <a href="#my-qr-codes">My codes</a>
            <a href="#about">About</a>
          </div>
          <button
            className="button button-dark nav-login"
            onClick={() => setShowLoginNotice(true)}
          >
            Log in <ArrowUpRight size={15} strokeWidth={2} />
          </button>
        </nav>
      </header>

      <main>
        <section className="hero container" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot" /> YOUR NEXT SCAN STARTS HERE</div>
            <h1>Everything,<br /><span>one scan.</span></h1>
            <p className="hero-description">
              Turn the things people need into a simple scan. Create a QR code
              for a website, Wi-Fi, contact, and more—in seconds.
            </p>
            <a className="text-link" href="#generator">
              Make your first QR code <ArrowUpRight size={16} />
            </a>
            <div className="hero-note">
              <span className="note-line" />
              Free to create. Yours to keep.
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="art-glow" />
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-card art-card-back">
              <span className="art-card-label">YOUR LINK</span>
              <span className="art-card-value">qlyro.com</span>
              <span className="art-card-bar" />
            </div>
            <div className="art-qr">
              <div className="art-qr-grid">
                {Array.from({ length: 64 }, (_, index) => (
                  <span key={index} className={index % 3 === 0 || index % 7 === 0 ? "filled" : ""} />
                ))}
              </div>
              <div className="art-qr-mark"><Logo markOnly /></div>
            </div>
            <div className="art-scan-label"><span /> READY TO SCAN</div>
            <div className="art-sparkle sparkle-one">✳</div>
            <div className="art-sparkle sparkle-two">✳</div>
          </div>
        </section>

        <section className="generator-section" id="generator">
          <div className="container">
            <div className="section-heading generator-heading">
              <div>
                <p className="eyebrow">THE QR STUDIO</p>
                <h2>Make it yours.</h2>
              </div>
              <p>Pick what you want to share.<br className="desktop-break" /> We’ll make it scan-ready.</p>
            </div>
            <Generator onSave={saveQrCode} />
          </div>
        </section>

        <SavedQrCodes
          records={savedQrCodes}
          loading={savedQrLoading}
          error={savedQrError}
          onDelete={deleteQrCode}
          onClearError={() => setSavedQrError("")}
        />

        <Features />

        <section className="pricing-section" id="pricing">
          <div className="container pricing-inner">
            <div>
              <p className="eyebrow">SIMPLE BY DESIGN</p>
              <h2>Good things shouldn’t<br />come with a catch.</h2>
            </div>
            <div className="pricing-card">
              <div className="pricing-card-top">
                <span>Qlyro Studio</span>
                <span className="pricing-pill">FREE</span>
              </div>
              <p className="price">$0 <span>/ to get started</span></p>
              <p className="pricing-description">Create, customize, and download static QR codes—no account required.</p>
              <a className="button button-lime" href="#generator">Create a QR code <ArrowUpRight size={16} /></a>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {showLoginNotice && (
        <div className="dialog-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowLoginNotice(false);
        }}>
          <section className="login-notice" role="dialog" aria-modal="true" aria-labelledby="login-title">
            <button className="icon-button dialog-close" onClick={() => setShowLoginNotice(false)} aria-label="Close">
              <X size={18} />
            </button>
            <Logo markOnly />
            <p className="eyebrow">A LITTLE HEADS-UP</p>
            <h2 id="login-title">Accounts are coming soon.</h2>
            <p>For now, create and download your static QR codes right here—no login needed.</p>
            <button className="button button-dark" onClick={() => setShowLoginNotice(false)}>Got it</button>
          </section>
        </div>
      )}
    </>
  );
}

export default App;
