import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "arthasense_research_session";

export async function GET(request: NextRequest) {
  const ownerId = request.cookies.get(SESSION_COOKIE)?.value;
  if (!ownerId) return NextResponse.json([], { headers: { "Cache-Control": "no-store" } });

  const token = process.env.INTELLIGENCE_API_TOKEN;
  const serviceUrl = process.env.INTELLIGENCE_SERVICE_URL?.replace(/\/+$/, "");
  if (!token || !serviceUrl) {
    return NextResponse.json({ error: "Research service is not configured." }, { status: 503 });
  }
  try {
    const response = await fetch(`${serviceUrl}/v1/research/history`, {
      headers: { Authorization: `Bearer ${token}`, "X-Research-Owner": ownerId },
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    return NextResponse.json(
      response.ok ? payload : { error: payload?.detail ?? "Research history failed." },
      { status: response.status, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Research API] History unavailable:", error);
    return NextResponse.json(
      { error: "Research service is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const ownerId = request.cookies.get(SESSION_COOKIE)?.value;
  if (!ownerId)
    return NextResponse.json({ cleared: 0 }, { headers: { "Cache-Control": "no-store" } });

  const token = process.env.INTELLIGENCE_API_TOKEN;
  const serviceUrl = process.env.INTELLIGENCE_SERVICE_URL?.replace(/\/+$/, "");
  if (!token || !serviceUrl) {
    return NextResponse.json({ error: "Research service is not configured." }, { status: 503 });
  }

  const conversationId = request.nextUrl.searchParams.get("conversation_id");
  const url = conversationId
    ? `${serviceUrl}/v1/research/conversations/${conversationId}`
    : `${serviceUrl}/v1/research/conversations`;

  try {
    const response = await fetch(url, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}`, "X-Research-Owner": ownerId },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    return NextResponse.json(
      response.ok ? payload : { error: payload?.detail ?? "Failed to delete conversation." },
      { status: response.status, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Research API] Delete history unavailable:", error);
    return NextResponse.json(
      { error: "Research service is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
