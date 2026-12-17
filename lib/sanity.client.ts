import { createClient } from "next-sanity";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "dummy";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

if (projectId === "dummy") {
  console.warn("WARNING: NEXT_PUBLIC_SANITY_PROJECT_ID is not configured. Sanity CMS queries will return fallback data.");
}

export const sanityConfig = {
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  perspective: "published" as const,
};

export const client = createClient(sanityConfig);

// How long pages are reused before they are rebuilt with fresh Sanity content. Every
// page queries Sanity (the footer does), so this one value controls the whole site.
// Publishing in Sanity refreshes pages sooner through /api/revalidate.
//
// Keep this long. One visit preloads ~30 linked pages, so with a short value (or
// "no-store") most visits make Vercel rebuild them all, which uses up the plan's
// Fast Origin Transfer allowance.
const REVALIDATE_SECONDS = 60 * 60;

const originalFetch = client.fetch.bind(client);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
client.fetch = (async function fetchWrapper(this: unknown, ...args: [query: string, ...rest: unknown[]]) {
  try {
    const query = args[0];
    const params = (args[1] || {}) as Record<string, any>;
    const options = (args[2] || {}) as any;
    
    // Add current date in IST to params automatically for scheduling
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
    params.currentDateIST = formatter.format(now);
    
    options.next = { revalidate: REVALIDATE_SECONDS, ...options.next };
    
    return await (originalFetch as any)(query, params, options);
  } catch (err) {
    // On the live site, let the error through: Next.js then keeps serving the last good
    // cached page instead of caching an empty one. Builds and dev still fall back.
    if (
      process.env.NODE_ENV === "production" &&
      process.env.NEXT_PHASE !== "phase-production-build"
    ) {
      throw err;
    }
    console.warn("Sanity query failed. Returning fallback empty state.", err);
    return [];
  }
} as typeof client.fetch);

export type SanityClientType = typeof client;

export { projectId, dataset, apiVersion };
