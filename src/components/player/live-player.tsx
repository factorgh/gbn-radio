"use client";

import Image from "next/image";
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
  Radio,
  Loader2,
  WifiOff,
} from "lucide-react";
import { usePlayer } from "./player-context";
import { cn } from "@/lib/utils";

interface LivePlayerProps {
  stationName: string;
  logoUrl: string;
  nowPlayingTitle?: string;
  nowPlayingArtist?: string;
  programmeTitle?: string;
  labels: {
    play: string;
    pause: string;
    mute: string;
    unmute: string;
    live: string;
    connecting: string;
    reconnecting: string;
    offline: string;
    error: string;
  };
}

export function LivePlayer({
  stationName,
  logoUrl,
  nowPlayingTitle,
  nowPlayingArtist,
  programmeTitle,
  labels,
}: LivePlayerProps) {
  const { status, volume, muted, enabled, toggle, setVolume, toggleMute } =
    usePlayer();

  const isPlaying = status === "playing";
  const isLoading = status === "loading";

  const statusLabel =
    status === "loading"
      ? labels.connecting
      : status === "error"
        ? labels.error
        : status === "offline" || !enabled
          ? labels.offline
          : labels.live;

  const liveLooksOk =
    enabled && status !== "offline" && status !== "error";

  return (
    <div className="player-bar fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[var(--player-height)] max-w-7xl items-center gap-3 px-3 py-2 sm:gap-4 sm:px-6">
        <button
          type="button"
          onClick={toggle}
          disabled={!enabled}
          aria-label={isPlaying ? labels.pause : labels.play}
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:h-12 sm:w-12",
            enabled
              ? "gold-gradient text-black hover:brightness-110"
              : "cursor-not-allowed bg-border text-muted",
          )}
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : isPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          )}
        </button>

        <div className="relative hidden h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-elevated xs:block sm:h-12 sm:w-12">
          <Image
            src={logoUrl}
            alt={stationName}
            fill
            className="object-cover"
            sizes="48px"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-0.5 flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                liveLooksOk ? "bg-danger/15 text-danger" : "bg-border text-muted",
              )}
            >
              {liveLooksOk ? (
                <span className="live-pulse h-1.5 w-1.5 rounded-full bg-danger" />
              ) : (
                <WifiOff className="h-3 w-3" />
              )}
              {statusLabel}
            </span>
            {programmeTitle ? (
              <span className="hidden truncate text-xs text-muted md:inline">
                {programmeTitle}
              </span>
            ) : null}
          </div>
          <p className="truncate text-sm font-medium text-foreground">
            {nowPlayingTitle || stationName}
          </p>
          <p className="truncate text-xs text-muted">
            {nowPlayingArtist || "Grace Broadcasting Network"}
          </p>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? labels.unmute : labels.mute}
            className="rounded-md p-2.5 text-muted transition hover:bg-surface-elevated hover:text-foreground"
          >
            {muted || volume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="hidden h-1 w-20 cursor-pointer appearance-none rounded-full bg-border accent-gold sm:block sm:w-24"
          />
          <Radio className="ml-1 hidden h-4 w-4 text-gold lg:block" />
        </div>
      </div>
    </div>
  );
}
