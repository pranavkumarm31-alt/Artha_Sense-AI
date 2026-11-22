import { randomUUID } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "arthasense_research_session";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = process.env.INTELLIGENCE_API_TOKEN;
  const serviceUrl = process.env.INTELLIGENCE_SERVICE_URL?.replace(/\/+$/, "");
  if (!token || !serviceUrl) {
    return NextResponse.json(
      { error: "Intelligence service is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { id } = await params;
  const ownerId = request.cookies.get(SESSION_COOKIE)?.value ?? randomUUID();
  try {
    const response = await fetch(`${serviceUrl}/v1/scenarios/${encodeURIComponent(id)}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Research-Owner": ownerId,
      },
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    return NextResponse.json(
      response.ok ? payload : { error: payload?.detail ?? "Failed to retrieve scenario." },
      { status: response.status, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Decisions API] Get scenario unavailable:", error);
    return NextResponse.json(
      { error: "Scenario service is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
