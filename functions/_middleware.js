// Cloudflare Pages Function. Sends every request for the old addresses to the real domain
// with a permanent (301) redirect, so Google sees ONE site, not three copies.
//   spark-edge-site.pages.dev  -> sparkedge.com.np
//   www.sparkedge.com.np       -> sparkedge.com.np
const CANONICAL_HOST = "sparkedge.com.np";

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname.endsWith(".pages.dev") || url.hostname === "www." + CANONICAL_HOST) {
    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
