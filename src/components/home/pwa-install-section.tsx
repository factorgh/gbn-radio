"use client";

import { PwaInstallButton } from "@/components/pwa/pwa-install-button";

interface PwaInstallSectionProps {
  title: string;
  subtitle: string;
  labels: {
    install: string;
    installHint: string;
    iosHint: string;
    installed: string;
  };
}

export function PwaInstallSection({
  title,
  subtitle,
  labels,
}: PwaInstallSectionProps) {
  return (
    <section className="border-b border-border bg-surface/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-9 sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:px-6 sm:py-11">
        <div className="max-w-xl">
          <div className="section-rule mb-3" />
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-foreground sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">{subtitle}</p>
        </div>
        <div className="w-full sm:max-w-md">
          <PwaInstallButton labels={labels} variant="banner" />
        </div>
      </div>
    </section>
  );
}
