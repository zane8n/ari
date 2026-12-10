import "server-only";
import { NextResponse } from "next/server";
import type { AuthorKey, Trip } from "@/db/schema";
import { hasValidHostSession } from "@/lib/server/host-auth";
import { isTrustedPost } from "@/lib/server/requestGuards";
import { findTripBySlug } from "@/lib/server/trip";
import { getTripViewer, type TripAccess } from "@/lib/server/tripAccess";

/**
 * The shared guard for every /api/host/trips/[slug]/* route: origin check
 * for writes, then access — the host, or a guest holding a valid pass for
 * this exact trip. `hostOnly` routes (managing passes) refuse guests.
 * Unknown trips look the same as forbidden ones to anyone but the host.
 */
export async function resolveTripRequest(
  request: Request,
  slug: string,
  mode: "read" | "write" | "delete",
  options: { hostOnly?: boolean } = {},
): Promise<{ trip: Trip; access: TripAccess; author: AuthorKey } | { response: NextResponse }> {
  if (mode !== "read" && !isTrustedPost(request, mode === "delete" ? null : "application/json")) {
    return { response: NextResponse.json({ error: "Rejected." }, { status: 403 }) };
  }
  const trip = await findTripBySlug(slug);
  const viewer = trip ? await getTripViewer(trip) : (await hasValidHostSession()) ? { access: "host" as const, author: "host" as const } : null;
  if (!viewer) return { response: NextResponse.json({ error: "Unauthorized." }, { status: 401 }) };
  if (!trip) return { response: NextResponse.json({ error: "Trip not found." }, { status: 404 }) };
  if (options.hostOnly && viewer.access !== "host") return { response: NextResponse.json({ error: "Only the host can do that." }, { status: 403 }) };
  return { trip, ...viewer };
}
