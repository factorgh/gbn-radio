import { tryConnectDB } from "@/lib/db";
import { ListenerSession, AuditLog } from "@/models/Analytics";
import { ListenerRequest } from "@/models/ListenerRequest";
import { Programme } from "@/models/Programme";
import { Presenter } from "@/models/Presenter";
import {
  getPublicStreamConfig,
  fetchStreamHealth,
} from "@/lib/station";

export default async function AdminOverviewPage() {
  const station = await getPublicStreamConfig();
  const health = await fetchStreamHealth(station.stream.statusUrl);
  const conn = await tryConnectDB();

  let stats = {
    sessions: 0,
    pendingRequests: 0,
    programmes: 0,
    presenters: 0,
    recentRequests: [] as Array<{
      _id: string;
      type: string;
      name: string;
      message: string;
      createdAt?: Date;
    }>,
  };

  if (conn) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [sessions, pendingRequests, programmes, presenters, recentRequests] =
      await Promise.all([
        ListenerSession.countDocuments({ startedAt: { $gte: since } }),
        ListenerRequest.countDocuments({ status: "pending" }),
        Programme.countDocuments({ isActive: true }),
        Presenter.countDocuments({ isActive: true }),
        ListenerRequest.find()
          .sort({ createdAt: -1 })
          .limit(8)
          .lean(),
      ]);
    stats = {
      sessions,
      pendingRequests,
      programmes,
      presenters,
      recentRequests: recentRequests.map((r) => ({
        _id: String(r._id),
        type: r.type,
        name: r.name,
        message: r.message,
        createdAt: r.createdAt,
      })),
    };
    await AuditLog.create({
      action: "dashboard:view",
      entity: "admin",
    }).catch(() => undefined);
  }

  const cards = [
    {
      label: "Stream status",
      value: health.status.toUpperCase(),
      hint:
        typeof health.listeners === "number"
          ? `${health.listeners} concurrent (Icecast)`
          : "Configure STREAM_STATUS_URL for live counts",
    },
    {
      label: "Sessions (24h)",
      value: String(stats.sessions),
      hint: "App play-start events",
    },
    {
      label: "Pending requests",
      value: String(stats.pendingRequests),
      hint: "Awaiting moderation",
    },
    {
      label: "Programmes / Presenters",
      value: `${stats.programmes} / ${stats.presenters}`,
      hint: "Active content",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted">
            {station.stationName} · {station.tagline}
          </p>
        </div>
        <a
          href="/admin/recordings"
          className="rounded-full border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-gold/10"
        >
          Manage recordings
        </a>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <p className="text-xs uppercase tracking-wide text-muted">
              {card.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-gold">{card.value}</p>
            <p className="mt-1 text-xs text-muted">{card.hint}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide">
          Recent listener interactions
        </h2>
        {stats.recentRequests.length === 0 ? (
          <p className="text-sm text-muted">
            No submissions yet. Connect MongoDB and seed data to populate this.
          </p>
        ) : (
          <ul className="space-y-3">
            {stats.recentRequests.map((r) => (
              <li
                key={r._id}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
              >
                <span className="text-gold">{r.type}</span> · {r.name}
                <p className="text-muted line-clamp-1">{r.message}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
