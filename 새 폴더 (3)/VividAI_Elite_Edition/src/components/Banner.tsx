"use client";

import { X } from "lucide-react";
import { useState } from "react";

export default function Banner() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="relative isolate flex items-center gap-x-6 overflow-hidden bg-gradient-to-r from-[#7B2CBF] to-[#00E5FF] px-6 py-2 border-b border-white/10 sm:px-3.5 sm:before:flex-1 shadow-[0_0_20px_rgba(123,44,191,0.2)]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white">
          <span className="flex items-center gap-2">
            <span className="bg-white/20 px-1.5 py-0.5 rounded text-[9px]">BETA</span>
            Vivid AI Launch Event: 30 Bonus Credits & 0 KRW First Strategy
            <span className="ml-1 opacity-60">›</span>
          </span>
        </p>
      </div>
      <div className="flex flex-1 justify-end">
        <button
          type="button"
          onClick={() => setIsVisible(false)}
          className="-m-3 p-3 focus-visible:outline-offset-[-4px] hover:scale-110 transition-transform"
        >
          <span className="sr-only">Dismiss</span>
          <X className="h-4 w-4 text-white/70" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
