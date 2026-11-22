import { NextResponse } from "next/server";

export async function GET() {
  const token = process.env.INTELLIGENCE_API_TOKEN;
  const serviceUrl = process.env.INTELLIGENCE_SERVICE_URL?.replace(/\/+$/, "");
  if (!token || !serviceUrl) {
    return NextResponse.json(
      { error: "Intelligence service is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const response = await fetch(`${serviceUrl}/v1/intelligence/predictive`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    return NextResponse.json(
      response.ok ? payload : { error: payload?.detail ?? "Failed to fetch predictive analysis." },
      { status: response.status, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Decisions API] Predictive economic analysis unavailable:", error);
    return NextResponse.json(
      { error: "Predictive economic analysis service is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
