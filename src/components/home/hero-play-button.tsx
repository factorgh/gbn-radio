"use client";

import { Loader2, Pause, Play } from "lucide-react";
import { usePlayer } from "@/components/player/player-context";

export function HeroPlayButton({
  playLabel,
  pauseLabel,
}: {
  playLabel: string;
  pauseLabel: string;
}) {
  const { status, toggle } = usePlayer();
  const playing = status === "playing";
  const loading = status === "loading";

  return (
    <button
      type="button"
      onClick={toggle}
      className="group inline-flex items-center gap-3 rounded-full gold-gradient px-6 py-3 text-sm font-semibold text-black shadow-[0_0_40px_rgba(212,175,55,0.25)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/15">
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : playing ? (
          <Pause className="h-5 w-5 fill-current" />
        ) : (
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        )}
      </span>
      {playing ? pauseLabel : playLabel}
    </button>
  );
}
