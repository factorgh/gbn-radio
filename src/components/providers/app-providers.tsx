"use client";

import { PlayerProvider } from "@/components/player/player-context";

export function AppProviders({
  children,
  streamUrl,
  backupUrls,
  playerEnabled,
}: {
  children: React.ReactNode;
  streamUrl: string;
  backupUrls: string[];
  playerEnabled: boolean;
}) {
  return (
    <PlayerProvider
      primaryUrl={streamUrl}
      backupUrls={backupUrls}
      enabled={playerEnabled}
    >
      {children}
    </PlayerProvider>
  );
}
