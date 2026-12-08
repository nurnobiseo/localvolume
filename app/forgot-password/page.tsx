"use client";
import Link from "next/link";
import { useState } from "react";
import AuthShell from "../../components/AuthShell";
import { getSupabase, isSupabaseConfigured } from "../../lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const connected = isSupabaseConfigured;

  const submit = async () => {
    if (!connected) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg("Please enter a real email address."); return; }
    setBusy(true); setMsg("");
    const sb = getSupabase();
    if (!sb) { setBusy(false); setMsg("Password reset is not connected yet."); return; }
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    setBusy(false);
    if (error) { setMsg("Could not send the reset email: " + error.message); return; }
    setSent(true);
    setMsg("Check your email — we sent you a password reset link. It opens on this site, never localhost.");
  };

  return (
    <AuthShell title="Forgot password?" sub="Enter your account email and we will send you a link to set a new password.">
      {!connected && (
        <p className="mb-4 border border-amber-400 bg-amber-50 p-3 text-[13px] leading-relaxed">
          Password reset is not connected yet. Supabase is not set up on this site. Connect
          Supabase (see supabase/schema.sql) to turn it on.
        </p>
      )}
      <label className="block text-sm font-semibold">Email</label>
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        type="email"
        placeholder="you@agency.com"
        disabled={!connected || sent}
        onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
        className="mt-1 w-full border border-line bg-cream px-3 py-2.5 disabled:opacity-50"
      />
      {msg && <p className="mt-3 text-sm text-navy">{msg}</p>}
      <button
        onClick={() => void submit()}
        disabled={busy || !connected || sent}
        className="mt-4 w-full bg-accent py-2.5 font-semibold text-white hover:bg-accentDark disabled:opacity-50"
      >
        {busy ? "Sending…" : sent ? "Reset email sent" : "Send reset link"}
      </button>
      <p className="mt-4 text-center text-sm">
        <Link href="/login" className="font-semibold text-accent hover:underline">← Back to log in</Link>
      </p>
    </AuthShell>
  );
}
