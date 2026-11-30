import Link from "next/link";

export const metadata = {
  title: "Offline",
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
        GBN Radio
      </p>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl">
        You&apos;re offline
      </h1>
      <p className="mt-3 max-w-md text-muted">
        Live radio needs a connection. Reconnect to listen to Grace Broadcasting
        Network.
      </p>
      <Link
        href="/en"
        className="mt-8 rounded-full gold-gradient px-5 py-2.5 text-sm font-semibold text-black"
      >
        Try again
      </Link>
    </div>
  );
}
