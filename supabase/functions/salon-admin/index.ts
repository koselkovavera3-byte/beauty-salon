import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, PATCH, OPTIONS",
  "Content-Type": "application/json",
};
function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!["GET", "PATCH"].includes(req.method)) return reply({ error: "METHOD_NOT_ALLOWED" }, 405);
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return reply({ error: "UNAUTHORIZED" }, 401);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) return reply({ error: "UNAUTHORIZED" }, 401);
  const { data: allow, error: allowError } = await admin.from("salon_admin_users").select("user_id").eq("user_id", userData.user.id).eq("is_active", true).maybeSingle();
  if (allowError) return reply({ error: "ADMIN_ACCESS_CHECK_FAILED" }, 500);
  if (!allow) return reply({ error: "ADMIN_ACCESS_REQUIRED" }, 403);
  if (req.method === "GET") {
    const [services, staff, bookings] = await Promise.all([
      admin.from("services").select("id,name,description,duration_minutes,price,is_active,sort_order").order("sort_order").order("name"),
      admin.from("staff").select("id,display_name,role,bio,photo_url,is_active,sort_order").order("sort_order").order("display_name"),
      admin.from("bookings").select("id,customer_name,customer_phone,customer_comment,starts_at,ends_at,status,created_at,services(name),staff(display_name)").order("starts_at", { ascending: true }).limit(100),
    ]);
    if (services.error || staff.error || bookings.error) return reply({ error: "DASHBOARD_LOAD_FAILED" }, 500);
    return reply({ user: { email: userData.user.email }, services: services.data || [], staff: staff.data || [], bookings: bookings.data || [], counts: { services: (services.data || []).length, activeServices: (services.data || []).filter((x) => x.is_active).length, staff: (staff.data || []).length, activeStaff: (staff.data || []).filter((x) => x.is_active).length, pendingBookings: (bookings.data || []).filter((x) => x.status === "pending").length } });
  }
  let payload: { booking_id?: string; status?: string };
  try { payload = await req.json(); } catch { return reply({ error: "INVALID_JSON" }, 400); }
  const allowed = ["confirmed", "cancelled", "completed", "no_show"];
  if (!payload.booking_id || !allowed.includes(payload.status || "")) return reply({ error: "INVALID_BOOKING_UPDATE" }, 400);
  const { data, error } = await admin.from("bookings").update({ status: payload.status, updated_at: new Date().toISOString() }).eq("id", payload.booking_id).select("id,status").maybeSingle();
  if (error) return reply({ error: "BOOKING_UPDATE_FAILED" }, 500);
  if (!data) return reply({ error: "BOOKING_NOT_FOUND" }, 404);
  return reply({ booking: data });
});