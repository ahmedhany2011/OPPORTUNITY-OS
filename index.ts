// Optional server-side AI assistant starter.
// Deploy with Supabase CLI after setting an AI provider secret in Supabase Functions secrets.
// Never put provider API keys in VITE_ environment variables or browser code.
// This function intentionally returns a safe setup message until you configure a provider.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { question } = await req.json().catch(() => ({}));
  if (typeof question !== "string" || question.trim().length === 0 || question.length > 1500) {
    return new Response(JSON.stringify({ error: "Please provide a short question." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({
    answer: "The AI assistant endpoint is installed as a starter. Connect and configure a server-side AI provider before enabling generated answers. Opportunity eligibility must always be checked against the official organizer source.",
    configured: false
  }), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
});
