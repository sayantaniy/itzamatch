import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/config/server";

const allowedMethods: Record<string, readonly string[]> = {
  google: ["POST"],
  login: ["POST"],
  logout: ["POST"],
  me: ["GET"],
  register: ["POST"],
};

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxyAuthRequest(
  request: NextRequest,
  { params }: RouteContext,
) {
  const { path } = await params;
  const [endpoint] = path;

  if (
    path.length !== 1 ||
    !endpoint ||
    !allowedMethods[endpoint]?.includes(request.method)
  ) {
    return NextResponse.json({ detail: "Authentication endpoint not found." }, {
      status: 404,
    });
  }

  const headers = new Headers({ Accept: "application/json" });
  const contentType = request.headers.get("content-type");
  const cookie = request.headers.get("cookie");
  if (contentType) headers.set("Content-Type", contentType);
  if (cookie) headers.set("Cookie", cookie);

  let body: string | undefined;
  if (request.method !== "GET") body = await request.text();

  let upstream: Response;
  try {
    upstream = await fetch(`${backendApiUrl}/auth/${endpoint}`, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      return NextResponse.json(
        { detail: "The authentication service is unavailable." },
        { status: 502 },
      );
    }
    throw error;
  }

  const responseHeaders = new Headers({ "Cache-Control": "no-store" });
  const upstreamContentType = upstream.headers.get("content-type");
  const setCookie = upstream.headers.get("set-cookie");
  if (upstreamContentType) {
    responseHeaders.set("Content-Type", upstreamContentType);
  }
  if (setCookie) {
    responseHeaders.set(
      "Set-Cookie",
      request.nextUrl.protocol === "https:" && !/;\s*secure/i.test(setCookie)
        ? `${setCookie}; Secure`
        : setCookie,
    );
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxyAuthRequest;
export const POST = proxyAuthRequest;
