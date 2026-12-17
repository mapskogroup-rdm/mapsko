import { type NextRequest, NextResponse } from "next/server";

const ALLOWED_HOSTS = new Set(["cdn.sanity.io"]);

/**
 * Project pages link to the PDF on Sanity's CDN directly. This route only keeps
 * older /api/brochure links working, by redirecting instead of proxying the file.
 */
export async function GET(req: NextRequest) {
  const rawFileUrl = new URL(req.url).searchParams.get("url");

  if (!rawFileUrl) {
    return NextResponse.json(
      { success: false, message: "Missing 'url' query param" },
      { status: 400 }
    );
  }

  let target: URL;
  try {
    target = new URL(rawFileUrl);
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid 'url' query param" },
      { status: 400 }
    );
  }

  if (target.protocol !== "https:") {
    return NextResponse.json(
      { success: false, message: "Only https URLs are allowed" },
      { status: 400 }
    );
  }

  if (!ALLOWED_HOSTS.has(target.host)) {
    return NextResponse.json(
      { success: false, message: "URL host not allowed" },
      { status: 400 }
    );
  }

  // Sanity file assets are typically under /files/
  if (!target.pathname.startsWith("/files/")) {
    return NextResponse.json(
      { success: false, message: "URL path not allowed" },
      { status: 400 }
    );
  }

  // Ask Sanity to send the file as a download with its original filename
  target.search = "?dl=";

  return NextResponse.redirect(target, 308);
}
