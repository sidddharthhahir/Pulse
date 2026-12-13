import { NextResponse, type NextRequest } from "next/server";

// Public read-only demo: every API call that could change data, spend
// Claude credits or publish to LinkedIn is refused. Viewing stays open.
export function middleware(req: NextRequest) {
  if (process.env.PULSE_DEMO !== "1") return NextResponse.next();
  // These GETs still act: export zips the repo, analytics-sync calls out.
  const actingGet = /^\/api\/(export|analytics-sync)(\/|$)/.test(req.nextUrl.pathname);
  if ((req.method === "GET" || req.method === "HEAD") && !actingGet) return NextResponse.next();
  return NextResponse.json(
    { error: "This is a read-only demo of Pulse: nothing can be run, changed or posted here. Every run you see is real, from my own use." },
    { status: 403 },
  );
}

export const config = { matcher: "/api/:path*" };
