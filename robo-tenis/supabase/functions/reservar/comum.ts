import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@17";

export const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

export function adminDb(): SupabaseClient {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
}

export async function usuario(req: Request) {
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
  if (!token) return null;
  const { data, error } = await adminDb().auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

export function stripe(): Stripe | null {
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) return null;
  return new Stripe(key, { httpClient: Stripe.createFetchHttpClient() });
}

export const TOLERANCIA_MIN = 10;
export const BLOCO_EXTRA_MIN = 15;

export function calculaExtra(fimISO: string, devolucaoISO: string, precoHoraCentavos: number) {
  const atrasoMin = Math.ceil((new Date(devolucaoISO).getTime() - new Date(fimISO).getTime()) / 60000);
  if (atrasoMin <= TOLERANCIA_MIN) return { minutos: Math.max(0, atrasoMin), valor: 0 };
  const blocos = Math.ceil(atrasoMin / BLOCO_EXTRA_MIN);
  return { minutos: atrasoMin, valor: blocos * Math.round(precoHoraCentavos / 4) };
}
