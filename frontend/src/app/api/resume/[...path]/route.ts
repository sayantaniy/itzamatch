import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/config/server";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

function isAllowedPath(path: string[], method: string) {
  if (path.length === 1 && path[0] === "my-resumes" && method === "GET") {
    return true;
  }
  if (path.length === 1 && path[0] === "upload" && method === "POST") {
    return true;
  }
  if (path.length === 1 && /^\d+$/.test(path[0])) {
    return ["GET", "PUT", "DELETE"].includes(method);
  }
  return false;
}

export async function proxyResumeRequest(
  request: NextRequest,
  { params }: RouteContext,
) {
  const { path } = await params;
  if (!isAllowedPath(path, request.method)) {
    return NextResponse.json(
      { detail: "Resume endpoint not found." },
      { status: 404 },
    );
  }

  const headers = new Headers({ Accept: "application/json" });
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("Cookie", cookie);
  if (request.method === "PUT" || request.method === "POST") {
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("Content-Type", contentType);
  }

  const body =
    request.method === "GET" || request.method === "DELETE"
      ? undefined
      : await request.arrayBuffer();

  let upstream: Response;
  try {
    upstream = await fetch(`${backendApiUrl}/resume/${path.join("/")}`, {
      method: request.method,
      headers,
      body: body ? new Uint8Array(body) : undefined,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      return NextResponse.json(
        { detail: "The resume service is unavailable." },
        { status: 502 },
      );
    }
    throw error;
  }

  const responseHeaders = new Headers({ "Cache-Control": "no-store" });
  const contentType = upstream.headers.get("content-type");
  if (contentType) responseHeaders.set("Content-Type", contentType);

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxyResumeRequest;
export const POST = proxyResumeRequest;
export const PUT = proxyResumeRequest;
export const DELETE = proxyResumeRequest;
