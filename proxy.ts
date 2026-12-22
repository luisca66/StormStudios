import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const PERMANENT_REDIRECTS: Record<string, string> = {
  "/": "/es",
  "/inicio": "/es",
  "/es/inicio": "/es",
  "/start": "/en",
  "/en/start": "/en",
  "/apps-2": "/es/apps",
  "/en/apps-2": "/en/apps",
  "/lessons-workshop": "/es/clases-taller",
  "/en/lessons-workshop": "/en/classes-workshop",
};

const APP_ROUTE_REWRITES: Record<string, string> = {
  "/en/apps/acordes/play": "/en/apps/acordes/jugar",
  "/en/apps/cosmic-ear/play": "/en/apps/cosmic-ear/jugar",
  "/en/apps/grados-menores/play": "/en/apps/grados-menores/jugar",
  "/en/apps/intervalos-cantados/play": "/en/apps/intervalos-cantados/jugar",
  "/en/apps/intervalos-cantados/game": "/en/apps/intervalos-cantados/juego",
  "/en/apps/intervalos-reconocimiento/play": "/en/apps/intervalos-reconocimiento/jugar",
  "/en/apps/intervalos-reconocimiento/game": "/en/apps/intervalos-reconocimiento/juego",
  "/en/apps/oido-absoluto-guitarra/play": "/en/apps/oido-absoluto-guitarra/jugar",
  "/en/apps/oido-absoluto-multi/play": "/en/apps/oido-absoluto-multi/jugar",
  "/en/apps/oido-absoluto-multi/game": "/en/apps/oido-absoluto-multi/juego",
};

const APP_ROUTE_PATTERNS = [
  // Apps con solo ruta /jugar
  /^\/(?:es|en)\/apps\/(?:acordes|acordes-cantar|cosmic-ear|desglose|grados-mayores|grados-menores|matematicas-mentales|oido-absoluto-guitarra)\/jugar$/i,
  // Apps con ruta /jugar y modo juego /juego
  /^\/(?:es|en)\/apps\/(?:intervalos-reconocimiento|intervalos-cantados|oido-absoluto-multi)\/(?:jugar|juego)$/i,
];

const GONE_PATTERNS = [
  /^\/(?:(?:es|en)\/)?(?:category|tag|author)(?:\/.*)?$/i,
  /^\/(?:(?:es|en)\/)?(?:feed|comments\/feed|wp-json)(?:\/.*)?$/i,
  /^\/(?:(?:es|en)\/)?page\/\d+$/i,
  /^\/(?:(?:es|en)\/)?\d{4}\/\d{2}\/\d{2}\/[^/]+$/i,
];

function normalizePathname(pathname: string) {
  if (pathname === "/") {
    return pathname;
  }

  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function buildRedirectResponse(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url, 308);
}

function buildRewriteResponse(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.rewrite(url);
}

function buildGoneResponse() {
  return new NextResponse("Gone", {
    status: 410,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

export default function proxy(request: NextRequest) {
  const pathname = normalizePathname(request.nextUrl.pathname);
  const redirectTarget = PERMANENT_REDIRECTS[pathname];

  if (redirectTarget) {
    return buildRedirectResponse(request, redirectTarget);
  }

  const rewriteTarget = APP_ROUTE_REWRITES[pathname];

  if (rewriteTarget) {
    return buildRewriteResponse(request, rewriteTarget);
  }

  if (APP_ROUTE_PATTERNS.some((pattern) => pattern.test(pathname))) {
    return NextResponse.next();
  }

  if (GONE_PATTERNS.some((pattern) => pattern.test(pathname))) {
    return buildGoneResponse();
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: [
    "/((?!_next|api(?:/|$)|\\.well-known(?:/|$)|favicon.ico|og(?:/|$)|catalog.json|manifest.webmanifest|robots.txt|sitemap.xml|tools(?:/|$)|apps(?:/|$)|vendor(?:/|$)|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|mp3|mp4|pdf|html|js)).*)",
  ],
};
