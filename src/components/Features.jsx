import React from "react";
import { ArrowUpRight, Fingerprint, Layers3, Sparkles, Zap } from "lucide-react";

const FEATURES = [
  {
    icon: Zap,
    title: "Ready in a moment",
    description: "Go from an idea to a scannable code in a few clicks. No setup, no learning curve.",
    number: "01",
  },
  {
    icon: Sparkles,
    title: "Looks like you",
    description: "Choose colors that feel at home with your brand, while keeping your code clear to scan.",
    number: "02",
  },
  {
    icon: Layers3,
    title: "More than a link",
    description: "Share Wi-Fi, a contact card, an email, a phone number, or a WhatsApp conversation.",
    number: "03",
  },
  {
    icon: Fingerprint,
    title: "Private by nature",
    description: "Your QR code is generated in your browser. The content you enter stays on your device.",
    number: "04",
  },
];

function Features() {
  return (
    <section className="features-section" id="features">
      <div className="container">
        <div className="section-heading features-heading">
          <div><p className="eyebrow">LESS FRICTION, MORE CONNECTION</p><h2>Small squares.<br /><span>Big possibilities.</span></h2></div>
          <a className="text-link" href="#generator">Try the QR studio <ArrowUpRight size={16} /></a>
        </div>
        <div className="feature-grid">
          {FEATURES.map(({ icon: Icon, title, description, number }) => (
            <article className="feature-card" key={number}>
              <div className="feature-card-top"><span className="feature-icon"><Icon size={19} strokeWidth={1.8} /></span><span className="feature-number">{number}</span></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;
