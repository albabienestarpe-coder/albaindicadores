import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
function equal(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function proxy(request: NextRequest) {
  // Local launchers bind exclusively to loopback. Hosted production fails closed.
  if (
    process.env.NODE_ENV === "development" ||
    process.env.ALBA_LOCAL_ONLY === "1"
  )
    return NextResponse.next();
  const user = process.env.ALBA_AUTH_USER,
    password = process.env.ALBA_AUTH_PASSWORD;
  if (!user || !password)
    return new NextResponse(
      "Configura el acceso privado antes de publicar Alba.",
      { status: 503 },
    );
  const auth = request.headers.get("authorization") ?? "";
  let credentials = "";
  try {
    if (auth.startsWith("Basic "))
      credentials = Buffer.from(auth.slice(6), "base64").toString("utf8");
  } catch {
    /* reject malformed credentials */
  }
  if (equal(credentials, `${user}:${password}`)) return NextResponse.next();
  return new NextResponse("Acceso privado", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Alba Bienestar", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|robots.txt).*)"],
};
