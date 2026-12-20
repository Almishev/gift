import { NextRequest, NextResponse } from "next/server";
import { isLocale, defaultLocale } from "@/lib/i18n/config";

export function proxy(request: NextRequest) {
  const firstSegment = request.nextUrl.pathname.split("/").filter(Boolean)[0];
  const locale = firstSegment && isLocale(firstSegment) ? firstSegment : defaultLocale;
  const response = NextResponse.next();
  response.headers.set("x-current-locale", locale);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg|.*\\..*).*)"],
};
