import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname !== "/") return NextResponse.next();

  const isAuth = req.cookies.get("fo-auth")?.value === "1";
  if (!isAuth) {
    const url = req.nextUrl.clone();
    url.pathname = "/landing";
    return NextResponse.rewrite(url); // ou NextResponse.redirect(url)
  }
  return NextResponse.next();
}

export const config = { matcher: ["/"] };
