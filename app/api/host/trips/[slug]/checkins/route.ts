import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { tripCheckins } from "@/db/schema";
import { serializeCheckin } from "@/lib/server/trip";
import { resolveTripRequest } from "@/lib/server/tripRoute";
import { checkinSchema } from "@/lib/validation/tripSchemas";

export const dynamic = "force-dynamic";

/** Marks a day's evening check-in done for whoever is signed in — each person keeps their own (re-submitting just updates it). */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const resolved = await resolveTripRequest(request, (await params).slug, "write");
  if ("response" in resolved) return resolved.response;

  const parsed = checkinSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid check-in." }, { status: 400 });
  const values = {
    highlight: parsed.data.highlight || null,
    mood: parsed.data.mood ?? null,
    completedAt: new Date(),
  };

  const [row] = await getDb()
    .insert(tripCheckins)
    .values({ tripId: resolved.trip.id, day: parsed.data.day, author: resolved.author, ...values })
    .onConflictDoUpdate({ target: [tripCheckins.tripId, tripCheckins.day, tripCheckins.author], set: values })
    .returning();

  return NextResponse.json({ checkin: serializeCheckin(row) });
}
