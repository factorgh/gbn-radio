"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "error" | "offline";

interface PlayerContextValue {
  status: PlayerStatus;
  volume: number;
  muted: boolean;
  streamUrl: string;
  backupUrls: string[];
  enabled: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

interface ProviderProps {
  children: React.ReactNode;
  primaryUrl: string;
  backupUrls?: string[];
  enabled?: boolean;
}

export function PlayerProvider({
  children,
  primaryUrl,
  backupUrls = [],
  enabled = true,
}: ProviderProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlIndexRef = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [volume, setVolumeState] = useState(0.85);
  const [muted, setMuted] = useState(false);

  const urls = useMemo(
    () => [primaryUrl, ...backupUrls].filter(Boolean),
    [primaryUrl, backupUrls],
  );
  const streamUrl = urls[0] || "";

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    // Do not set crossOrigin — Icecast often lacks CORS; playback still works
    // for simple <audio> streaming without canvas/WebAudio access.
    audioRef.current = audio;

    const onPlaying = () => setStatus("playing");
    const onWaiting = () => setStatus("loading");
    const onPause = () => {
      if (!audio.ended) setStatus("paused");
    };
    const onError = () => {
      setStatus("error");
      // Try next backup / reconnect
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      reconnectTimer.current = setTimeout(() => {
        if (!audioRef.current) return;
        urlIndexRef.current = (urlIndexRef.current + 1) % Math.max(urls.length, 1);
        const next = urls[urlIndexRef.current];
        if (!next) {
          setStatus("offline");
          return;
        }
        setStatus("loading");
        // Avoid cache-bust query on root mounts like http://host:8000/
        const bust =
          next.endsWith("/") ? `${next}?_=${Date.now()}` : `${next}${next.includes("?") ? "&" : "?"}_=${Date.now()}`;
        audioRef.current.src = bust;
        audioRef.current.load();
        audioRef.current.play().catch(() => setStatus("error"));
      }, 800);
    };

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);

    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
  }, [urls]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  const play = useCallback(() => {
    if (!enabled || !audioRef.current || !urls.length) {
      setStatus("offline");
      return;
    }
    const audio = audioRef.current;
    const url = urls[urlIndexRef.current] || urls[0];
    setStatus("loading");
    // Cache-bust for live streams so resume fetches fresh data
    audio.src = `${url}${url.includes("?") ? "&" : "?"}_=${Date.now()}`;
    audio.load();
    audio
      .play()
      .then(() => setStatus("playing"))
      .catch(() => setStatus("error"));

    // Track listening session (best-effort)
    fetch("/api/analytics/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start" }),
    }).catch(() => undefined);
  }, [enabled, urls]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setStatus("paused");
  }, []);

  const toggle = useCallback(() => {
    if (status === "playing") pause();
    else play();
  }, [status, play, pause]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(Math.min(1, Math.max(0, v)));
    if (v > 0) setMuted(false);
  }, []);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  const value = useMemo(
    () => ({
      status,
      volume,
      muted,
      streamUrl,
      backupUrls,
      enabled,
      play,
      pause,
      toggle,
      setVolume,
      toggleMute,
    }),
    [
      status,
      volume,
      muted,
      streamUrl,
      backupUrls,
      enabled,
      play,
      pause,
      toggle,
      setVolume,
      toggleMute,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}
