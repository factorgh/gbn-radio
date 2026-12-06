"use client";

import { Loader2, Pause, Play } from "lucide-react";
import { usePlayer } from "@/components/player/player-context";
import { cn } from "@/lib/utils";

export function HeroPlayButton({
  playLabel,
  pauseLabel,
  size = "md",
}: {
  playLabel: string;
  pauseLabel: string;
  size?: "md" | "lg";
}) {
  const { status, toggle } = usePlayer();
  const playing = status === "playing";
  const loading = status === "loading";
  const large = size === "lg";

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "group inline-flex items-center gap-3 rounded-full gold-gradient font-semibold text-black transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
        large
          ? "px-7 py-4 text-base shadow-[0_0_60px_rgba(212,175,55,0.35)] sm:px-9 sm:py-5 sm:text-lg"
          : "px-6 py-3 text-sm shadow-[0_0_40px_rgba(212,175,55,0.25)]",
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-full bg-black/15",
          large ? "h-12 w-12 sm:h-14 sm:w-14" : "h-10 w-10",
        )}
      >
        {loading ? (
          <Loader2 className={cn(large ? "h-6 w-6" : "h-5 w-5", "animate-spin")} />
        ) : playing ? (
          <Pause className={cn(large ? "h-6 w-6" : "h-5 w-5", "fill-current")} />
        ) : (
          <Play
            className={cn(
              large ? "ml-0.5 h-6 w-6" : "ml-0.5 h-5 w-5",
              "fill-current",
            )}
          />
        )}
      </span>
      {playing ? pauseLabel : playLabel}
    </button>
  );
}
