import type { APIRoute } from "astro";
import { unsubscribeByToken } from "../../lib/signups.mjs";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const result = await unsubscribeByToken(url.searchParams.get("token") || "");
  return new Response(JSON.stringify(result), {
    status: result.status,
    headers: { "Content-Type": "application/json" },
  });
};

export const POST: APIRoute = async ({ request, url }) => {
  let token = url.searchParams.get("token") || "";
  const type = request.headers.get("content-type") || "";
  if (!token && type.includes("application/json")) {
    const body = (await request.json()) as { token?: string };
    token = body.token || "";
  } else if (!token) {
    const form = await request.formData();
    token = String(form.get("token") || "");
  }
  const result = await unsubscribeByToken(token);
  return new Response(JSON.stringify(result), {
    status: result.status,
    headers: { "Content-Type": "application/json" },
  });
};
