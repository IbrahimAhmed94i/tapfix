import "server-only";
import { createClient } from "@supabase/supabase-js";

// service role: بيتستخدم في السيرفر بس. المتصفح مبيكلمش الجداول مباشرة (RLS مقفول للعامة).
export const admin = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
