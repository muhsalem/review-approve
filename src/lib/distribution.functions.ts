import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function serverPublic() {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

/** سجل عام لمسار التبرعات نحو الحالات — بيانات مجهولة الهوية بالكامل. */
export const getDistributionFeed = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const [feed, pipeline] = await Promise.all([
    sb.rpc("public_distribution_feed"),
    sb.rpc("public_vacancy_pipeline"),
  ]);
  return {
    feed: feed.data ?? [],
    pipeline: pipeline.data ?? [],
    error: feed.error?.message ?? pipeline.error?.message ?? null,
  };
});
