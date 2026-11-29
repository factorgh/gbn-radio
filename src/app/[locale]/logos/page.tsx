import Image from "next/image";
import type { Locale } from "@/i18n/config";

const logos = [
  {
    file: "gbn-logo-01-headphones.jpg",
    title: "Option 1 — Headphones",
    note: "Closest to the brand artwork. Current site default.",
  },
  {
    file: "gbn-logo-02-wordmark.jpg",
    title: "Option 2 — Wordmark",
    note: "Clean header-friendly wordmark with equalizer.",
  },
  {
    file: "gbn-logo-03-globe-seal.jpg",
    title: "Option 3 — Globe seal",
    note: "Global broadcast badge with mic + globe.",
  },
  {
    file: "gbn-logo-04-monogram.jpg",
    title: "Option 4 — Monogram",
    note: "Minimal app-icon style mark.",
  },
  {
    file: "gbn-logo-05-tower-seal.jpg",
    title: "Option 5 — Tower seal",
    note: "Formal institutional lockup.",
  },
];

export default async function LogosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-gold">
        GBN Logo samples
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        Choose one option. Tell the team which number you prefer, then we will
        set it as the primary logo in Admin → Stream.
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {logos.map((logo, index) => (
          <div
            key={logo.file}
            className="overflow-hidden rounded-2xl border border-border bg-surface"
          >
            <div className="relative aspect-square bg-black">
              <Image
                src={`/branding/logos/${logo.file}`}
                alt={logo.title}
                fill
                className="object-contain p-4"
                sizes="(max-width:768px) 100vw, 33vw"
              />
            </div>
            <div className="space-y-1 p-4">
              <p className="text-xs uppercase tracking-wide text-gold">
                Sample {index + 1}
              </p>
              <h2 className="font-semibold">{logo.title}</h2>
              <p className="text-sm text-muted">{logo.note}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
