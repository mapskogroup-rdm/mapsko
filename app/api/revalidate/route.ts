import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type SanityWebhookPayload = {
  _type: string;
};

// Sanity document types that appear on the website
const CONTENT_TYPES = new Set([
  "project",
  "blog",
  "news",
  "featuredIn",
  "landingPage",
]);

/**
 * Called by a Sanity webhook when content is published, changed or deleted, so
 * edits show up right away instead of after the cache time in lib/sanity.client.ts.
 */
export async function POST(req: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody<SanityWebhookPayload>(
      req,
      process.env.SANITY_REVALIDATE_SECRET
    );

    if (!isValidSignature) {
      console.error("Invalid webhook signature");
      return new Response("Invalid signature", { status: 401 });
    }

    if (!body?._type) {
      console.error("Webhook body missing _type:", body);
      return new Response("Bad Request: Missing _type", { status: 400 });
    }

    if (!CONTENT_TYPES.has(body._type)) {
      return NextResponse.json({
        revalidated: false,
        reason: `Type "${body._type}" is not configured for revalidation`,
      });
    }

    // Refresh every page: content is shared widely (the footer lists projects on all
    // pages), and each page is only rebuilt when someone next visits it.
    revalidatePath("/", "layout");
    console.log(`Revalidated all pages after a ${body._type} change`);

    return NextResponse.json({
      revalidated: true,
      now: Date.now(),
      type: body._type,
    });
  } catch (err: any) {
    console.error("Error revalidating:", err);
    return new Response(err.message, { status: 500 });
  }
}
