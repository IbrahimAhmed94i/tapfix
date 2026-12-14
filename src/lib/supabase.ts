import "server-only";
import { createClient } from "@supabase/supabase-js";

// لو متغيرات البيئة مش موجودة، التطبيق بيشتغل في "وضع تجريبي" من غير حفظ فعلي
export const hasDb = () =>
  !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY && !!process.env.DEMO_CENTER_ID;

// service role: سيرفر بس. المتصفح مبيكلمش الجداول مباشرة (RLS مقفول للعامة).
export const admin = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
