"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Radio, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { localeLabels, type Locale } from "@/i18n/config";
import { usePlayer } from "@/components/player/player-context";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface SiteHeaderProps {
  locale: Locale;
  logoUrl: string;
  stationName: string;
  labels: {
    home: string;
    programmes: string;
    presenters: string;
    news: string;
    recordings: string;
    contact: string;
    request: string;
    listenLive: string;
    install?: string;
  };
}

export function SiteHeader({
  locale,
  logoUrl,
  stationName,
  labels,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const { status, toggle, play } = usePlayer();

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const links = [
    { href: `/${locale}`, label: labels.home },
    { href: `/${locale}/programmes`, label: labels.programmes },
    { href: `/${locale}/presenters`, label: labels.presenters },
    { href: `/${locale}/news`, label: labels.news },
    { href: `/${locale}/recordings`, label: labels.recordings },
    { href: `/${locale}/contact`, label: labels.contact },
    { href: `/${locale}/request`, label: labels.request },
  ];

  const stripLocale = (path: string) =>
    path.replace(new RegExp(`^/${locale}`), "") || "/";

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-4 sm:px-6">
        <Link href={`/${locale}`} className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-gold/40 sm:h-10 sm:w-10">
            <Image src={logoUrl} alt={stationName} fill className="object-cover" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold tracking-wide text-gold">
              {stationName}
            </span>
            <span className="hidden truncate text-[11px] text-muted sm:block">
              Grace Broadcasting Network
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex">
          {links.map((link) => {
            const active =
              stripLocale(pathname) === stripLocale(link.href) ||
              (link.href !== `/${locale}` && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-2.5 py-2 text-sm transition",
                  active
                    ? "text-gold"
                    : "text-muted hover:bg-surface hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {installEvent ? (
            <button
              type="button"
              onClick={async () => {
                await installEvent.prompt();
                setInstallEvent(null);
              }}
              className="hidden items-center gap-1 rounded-full border border-border px-2.5 py-1.5 text-xs text-muted hover:text-gold sm:inline-flex"
              aria-label={labels.install || "Install app"}
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{labels.install || "Install"}</span>
            </button>
          ) : null}

          <label className="sr-only" htmlFor="locale-switch">
            Language
          </label>
          <select
            id="locale-switch"
            className="hidden rounded-md border border-border bg-surface px-2 py-1.5 text-xs text-foreground md:block"
            value={locale}
            onChange={(e) => {
              const next = e.target.value;
              const rest = pathname.replace(new RegExp(`^/${locale}`), "") || "";
              window.location.href = `/${next}${rest}`;
            }}
          >
            {(Object.keys(localeLabels) as Locale[]).map((code) => (
              <option key={code} value={code}>
                {localeLabels[code]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => (status === "playing" ? toggle() : play())}
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-gold transition hover:bg-gold/20"
          >
            <Radio className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{labels.listenLive}</span>
          </button>

          <button
            type="button"
            className="rounded-md p-2 text-foreground xl:hidden"
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-surface px-4 py-3 xl:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-3 text-sm text-foreground hover:bg-surface-elevated"
              >
                {link.label}
              </Link>
            ))}
            {installEvent ? (
              <button
                type="button"
                onClick={async () => {
                  await installEvent.prompt();
                  setInstallEvent(null);
                  setOpen(false);
                }}
                className="rounded-md px-3 py-3 text-left text-sm text-gold"
              >
                {labels.install || "Install app"}
              </button>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
