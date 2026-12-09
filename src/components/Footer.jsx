import React from "react";
import { ArrowUpRight } from "lucide-react";
import Logo from "./Logo.jsx";

function Footer() {
  return (
    <footer className="site-footer" id="about">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand-link" href="#home"><Logo /></a>
            <p>Good connections start<br />with one little scan.</p>
          </div>
          <div className="footer-about">
            <p className="eyebrow">ABOUT QLYRO</p>
            <p>Qlyro makes sharing the everyday things a little simpler. No fuss, just a better way to connect what matters.</p>
          </div>
          <div className="footer-links">
            <p className="eyebrow">EXPLORE</p>
            <a href="#features">Features <ArrowUpRight size={13} /></a>
            <a href="#pricing">Pricing <ArrowUpRight size={13} /></a>
            <a href="#generator">QR Studio <ArrowUpRight size={13} /></a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Qlyro. Everything, one scan.</span>
          <span className="footer-static-note"><span className="status-dot" /> Made for the moment.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
