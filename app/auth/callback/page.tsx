"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthShell from "../../../components/AuthShell";
import { getSupabase, isSupabaseConfigured } from "../../../lib/supabase";

export default function AuthCallback() {
  const router = useRouter();
  const [msg, setMsg] = useState("Confirming your email…");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    (async () => {
      if (!isSupabaseConfigured) { setMsg("Login is not connected yet on this site."); setFailed(true); return; }
      const sb = getSupabase();
      if (!sb) { setFailed(true); return; }
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      if (code) {
        const { error } = await sb.auth.exchangeCodeForSession(code);
        if (!error) { router.push("/search"); return; }
      }
      const { data, error } = await sb.auth.getSession();
      if (!error && data.session) { router.push("/search"); return; }
      setMsg("Email not confirmed — this confirmation link did not sign you in. It may have expired or already been used.");
      setFailed(true);
    })();
  }, [router]);

  return (
    <AuthShell title="Confirming your email">
      <p className="text-sm text-muted">{msg}</p>
      {failed && (
        <p className="mt-4 text-sm">
          <Link href="/login" className="font-semibold text-accent hover:underline">Go to log in</Link>
          {" · "}
          <Link href="/signup" className="font-semibold text-accent hover:underline">Sign up again</Link>
        </p>
      )}
    </AuthShell>
  );
}
