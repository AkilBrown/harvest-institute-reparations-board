import type { APIRoute } from "astro";
import { parseSignupInput, saveSignup } from "../../lib/signups.mjs";

export const prerender = false;

async function readBody(request: Request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    return (await request.json()) as Record<string, unknown>;
  }
  const form = await request.formData();
  return Object.fromEntries(form.entries());
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await readBody(request);
    const result = await saveSignup(parseSignupInput(body));
    return new Response(JSON.stringify(result), {
      status: result.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "server_error",
        message: "Sign-ups open soon. Please try again later.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};
