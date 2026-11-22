import { randomUUID } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "arthasense_research_session";

export async function POST(request: NextRequest) {
  const token = process.env.INTELLIGENCE_API_TOKEN;
  const serviceUrl = process.env.INTELLIGENCE_SERVICE_URL?.replace(/\/+$/, "");
  if (!token || !serviceUrl) {
    return NextResponse.json(
      { error: "Intelligence service is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ownerId = request.cookies.get(SESSION_COOKIE)?.value ?? randomUUID();
  try {
    const body = await request.json();
    const response = await fetch(`${serviceUrl}/v1/scenarios/compare`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-Research-Owner": ownerId,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    return NextResponse.json(
      response.ok ? payload : { error: payload?.detail ?? "Scenario comparison failed." },
      { status: response.status, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Decisions API] Compare unavailable:", error);
    return NextResponse.json(
      { error: "Scenario comparison service is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
