import { createClient } from "@supabase/supabase-js";

// Publishable/anon keys are intended for browser use. Never place a service-role
// key in this client bundle. Configure the same values in Vercel for deployment.
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://epxuwvmxilhpiukspewe.supabase.co";
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_tfN73rmfXoo3mzmeL7f3dw_QjwkoI8V";

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
