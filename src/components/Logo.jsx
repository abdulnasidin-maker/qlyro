import React from "react";
import { ScanLine } from "lucide-react";

function Logo({ markOnly = false }) {
  return (
    <span className={`logo${markOnly ? " logo-mark-only" : ""}`}>
      <span className="logo-mark"><ScanLine size={19} strokeWidth={2.5} /></span>
      {!markOnly && <span className="logo-word">qlyro<span>.</span></span>}
    </span>
  );
}

export default Logo;
