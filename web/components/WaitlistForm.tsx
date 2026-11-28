"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function WaitlistForm({
  source,
  variant = "light",
}: {
  source: string;
  variant?: "light" | "dark";
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isDark = variant === "dark";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    setErrorMsg(null);

    const { error } = await supabase.from("waitlist").insert({
      email: email.toLowerCase().trim(),
      source,
      referrer:
        typeof document !== "undefined" ? document.referrer || null : null,
    });

    if (error) {
      setStatus("error");
      // Postgres unique_violation = duplicate email = treat as success
      if (error.code === "23505") {
        setStatus("success");
      } else {
        setErrorMsg(error.message);
      }
      return;
    }
    setStatus("success");
    setEmail("");
  }

  if (status === "success") {
    return (
      <div
        className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium ${
          isDark
            ? "bg-moss/20 text-emerald-200 border border-moss/30"
            : "bg-moss-soft text-moss border border-moss/20"
        }`}
      >
        <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
        Thanks! We&apos;ll notify you when the iOS app launches.
      </div>
    );
  }

  return (
    <div>
      <form
        onSubmit={onSubmit}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className={`flex-1 min-w-0 rounded-full px-5 py-3 text-sm outline-none transition-all ${
            isDark
              ? "bg-white/10 border border-white/15 text-warm-50 placeholder:text-warm-300/70 focus:border-warm-400 focus:bg-white/15"
              : "bg-white border border-warm-200 text-warm-900 placeholder:text-warm-400 focus:border-warm-500 focus:ring-4 focus:ring-warm-500/10"
          }`}
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className={`rounded-full px-6 py-3 text-sm font-semibold transition-all disabled:opacity-50 whitespace-nowrap cursor-pointer ${
            isDark
              ? "bg-warm-500 hover:bg-warm-400 text-warm-900 shadow-sm"
              : "bg-warm-900 hover:bg-warm-700 text-warm-50 shadow-sm"
          }`}
        >
          {status === "submitting" ? "Joining..." : "Notify me"}
        </button>
      </form>
      {status === "error" && errorMsg && (
        <p className="mt-2 text-coral text-xs text-center">{errorMsg}</p>
      )}
    </div>
  );
}
