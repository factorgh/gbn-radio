"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function RailCarousel({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollBy(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.75, 420), behavior: "smooth" });
  }

  return (
    <div className="relative">
      <div className="mb-4 flex items-center justify-end gap-2">
        <button
          type="button"
          aria-label={`${label} previous`}
          onClick={() => scrollBy(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:border-gold/40 hover:text-gold"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label={`${label} next`}
          onClick={() => scrollBy(1)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:border-gold/40 hover:text-gold"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div
        ref={scrollerRef}
        className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:gap-5 sm:px-6"
      >
        {children}
      </div>
    </div>
  );
}
