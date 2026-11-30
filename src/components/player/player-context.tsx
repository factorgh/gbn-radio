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

function bustUrl(url: string) {
  if (url.endsWith("/")) return `${url}?_=${Date.now()}`;
  return `${url}${url.includes("?") ? "&" : "?"}_=${Date.now()}`;
}

/** Drop insecure http:// streams when the page itself is https (mixed content). */
function usableUrls(urls: string[]) {
  if (typeof window === "undefined") return urls;
  if (window.location.protocol !== "https:") return urls;
  const httpsOnly = urls.filter((u) => !/^http:\/\//i.test(u));
  return httpsOnly.length > 0 ? httpsOnly : urls;
}

export function PlayerProvider({
  children,
  primaryUrl,
  backupUrls = [],
  enabled = true,
}: ProviderProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlIndexRef = useRef(0);
  const attemptsRef = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [volume, setVolumeState] = useState(0.85);
  const [muted, setMuted] = useState(false);

  const urls = useMemo(
    () => usableUrls([primaryUrl, ...backupUrls].filter(Boolean)),
    [primaryUrl, backupUrls],
  );
  const streamUrl = urls[0] || "";

  const clearTimers = () => {
    if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    if (loadingTimer.current) clearTimeout(loadingTimer.current);
    reconnectTimer.current = null;
    loadingTimer.current = null;
  };

  const tryUrl = useCallback(
    (index: number) => {
      const audio = audioRef.current;
      if (!audio || !urls.length) {
        setStatus("offline");
        return;
      }
      if (attemptsRef.current >= urls.length * 2) {
        clearTimers();
        setStatus("error");
        return;
      }
      attemptsRef.current += 1;
      const url = urls[((index % urls.length) + urls.length) % urls.length];
      urlIndexRef.current = ((index % urls.length) + urls.length) % urls.length;
      setStatus("loading");
      if (loadingTimer.current) clearTimeout(loadingTimer.current);
      // If a mount hangs (mixed content / dead proxy), rotate after a few seconds
      loadingTimer.current = setTimeout(() => {
        if (!audioRef.current) return;
        urlIndexRef.current = (urlIndexRef.current + 1) % urls.length;
        tryUrl(urlIndexRef.current);
      }, 5000);

      audio.src = bustUrl(url);
      audio.load();
      audio.play().catch(() => {
        // Immediate failover — don't wait only for the error event
        if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
        reconnectTimer.current = setTimeout(() => {
          urlIndexRef.current = (urlIndexRef.current + 1) % urls.length;
          tryUrl(urlIndexRef.current);
        }, 400);
      });
    },
    [urls],
  );

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    // Do not set crossOrigin — Icecast often lacks CORS; playback still works
    // for simple <audio> streaming without canvas/WebAudio access.
    audioRef.current = audio;

    const onPlaying = () => {
      clearTimers();
      setStatus("playing");
    };
    const onWaiting = () => setStatus("loading");
    const onPause = () => {
      if (!audio.ended) setStatus("paused");
    };
    const onError = () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      reconnectTimer.current = setTimeout(() => {
        if (!audioRef.current || !urls.length) {
          setStatus("offline");
          return;
        }
        urlIndexRef.current = (urlIndexRef.current + 1) % urls.length;
        tryUrl(urlIndexRef.current);
      }, 600);
    };

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);

    return () => {
      clearTimers();
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
  }, [urls, tryUrl]);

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
    attemptsRef.current = 0;
    tryUrl(urlIndexRef.current);

    fetch("/api/analytics/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start" }),
    }).catch(() => undefined);
  }, [enabled, urls, tryUrl]);

  const pause = useCallback(() => {
    clearTimers();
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
