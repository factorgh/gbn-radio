import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getStationSettings } from "@/lib/station";
import { StreamSettingsForm } from "@/components/admin/stream-settings-form";

export default async function AdminStreamPage() {
  const { error, session } = await requireAuth("stream:manage");
  if (error === "Unauthorized") redirect("/admin/login");
  if (error === "Forbidden") {
    return <p className="text-danger">You do not have permission to manage streams.</p>;
  }

  const settings = await getStationSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Stream configuration</h1>
        <p className="text-sm text-muted">
          Public stream URLs only. Source passwords and private Icecast credentials
          never ship to the website.
        </p>
        <p className="mt-1 text-xs text-muted">Signed in as {session?.user.email}</p>
      </div>
      <StreamSettingsForm
        initial={{
          stationName: settings.stationName,
          tagline: settings.tagline,
          logoUrl: settings.logoUrl,
          primaryUrl: settings.stream?.primaryUrl || "",
          backupUrls: (settings.stream?.backupUrls || []).join("\n"),
          statusUrl: settings.stream?.statusUrl || "",
          playerEnabled: settings.stream?.playerEnabled !== false,
          format: settings.stream?.format || "mp3",
          email: settings.email,
          phone: settings.phone,
          whatsapp: settings.whatsapp,
          address: settings.address,
          timezone: settings.timezone,
        }}
      />
    </div>
  );
}
