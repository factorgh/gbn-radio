import { NextResponse } from "next/server";
import {
  getPublicStreamConfig,
  getNowPlaying,
  getOnAirProgramme,
  fetchStreamHealth,
} from "@/lib/station";

export async function GET() {
  const station = await getPublicStreamConfig();
  const [nowPlaying, onAir, health] = await Promise.all([
    getNowPlaying(),
    getOnAirProgramme(station.timezone),
    fetchStreamHealth(station.stream.statusUrl),
  ]);

  return NextResponse.json({
    station,
    nowPlaying,
    onAir: onAir
      ? {
          title: onAir.programme.title,
          slug: onAir.programme.slug,
          presenters: onAir.programme.presenterIds,
        }
      : null,
    health,
  });
}
