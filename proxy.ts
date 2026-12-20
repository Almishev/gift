import { NextRequest, NextResponse } from "next/server";
import { isLocale, defaultLocale } from "@/lib/i18n/config";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const firstSegment = request.nextUrl.pathname.split("/").filter(Boolean)[0];
  const pathLocale = firstSegment && isLocale(firstSegment) ? firstSegment : null;

  if (pathname === "/") {
    const savedLocale = request.cookies.get("locale")?.value;
    const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();
    const locale = savedLocale && isLocale(savedLocale)
      ? savedLocale
      : country === "BG"
        ? "bg"
        : country === "GR"
          ? "el"
          : country
            ? "en"
            : defaultLocale;

    const response = NextResponse.redirect(new URL(`/${locale}`, request.url));
    response.cookies.set("locale", locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
    });
    response.headers.set("x-current-locale", locale);
    return response;
  }

  const locale = pathLocale ?? defaultLocale;
  const response = NextResponse.next();
  response.headers.set("x-current-locale", locale);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg|.*\\..*).*)"],
};
