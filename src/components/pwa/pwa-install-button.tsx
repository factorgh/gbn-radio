"use client";

import { Download, Share, Check } from "lucide-react";
import { useEffect, useState } from "react";
import {
  initPwaInstallCapture,
  isIosDevice,
  isPwaInstalled,
  promptPwaInstall,
  subscribePwaInstall,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa-install";
import { cn } from "@/lib/utils";

interface PwaInstallButtonProps {
  labels: {
    install: string;
    installHint: string;
    iosHint: string;
    installed: string;
  };
  variant?: "hero" | "banner";
  className?: string;
}

export function PwaInstallButton({
  labels,
  variant = "banner",
  className,
}: PwaInstallButtonProps) {
  const [promptEvent, setPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    initPwaInstallCapture();
    setInstalled(isPwaInstalled());
    setIos(isIosDevice());
    return subscribePwaInstall((event) => {
      setPromptEvent(event);
      if (!event && isPwaInstalled()) setInstalled(true);
    });
  }, []);

  if (installed) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-4 py-2 text-sm text-success",
          className,
        )}
      >
        <Check className="h-4 w-4" />
        {labels.installed}
      </div>
    );
  }

  const canNativeInstall = Boolean(promptEvent);

  async function onInstall() {
    if (canNativeInstall) {
      setBusy(true);
      await promptPwaInstall();
      setBusy(false);
      if (isPwaInstalled()) setInstalled(true);
      return;
    }
    setShowHelp((v) => !v);
  }

  const hint =
    ios && !canNativeInstall
      ? labels.iosHint
      : canNativeInstall
        ? labels.installHint
        : labels.installHint;

  if (variant === "banner") {
    return (
      <div className={cn("w-full", className)}>
        <button
          type="button"
          onClick={onInstall}
          disabled={busy}
          className="flex w-full min-h-[4.5rem] items-center justify-center gap-3 rounded-2xl border border-gold/40 bg-gold/15 px-5 py-4 text-left transition hover:bg-gold/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.99]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full gold-gradient text-black">
            {ios && !canNativeInstall ? (
              <Share className="h-5 w-5" />
            ) : (
              <Download className="h-5 w-5" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold text-gold sm:text-lg">
              {busy ? "…" : labels.install}
            </span>
            <span className="mt-0.5 block text-sm text-muted">{hint}</span>
          </span>
        </button>
        {showHelp ? (
          <p className="mt-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-muted">
            {ios ? labels.iosHint : labels.installHint}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onInstall}
      disabled={busy}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-5 py-3 text-sm font-semibold text-gold transition hover:bg-gold/20",
        className,
      )}
    >
      <Download className="h-4 w-4" />
      {busy ? "…" : labels.install}
    </button>
  );
}
