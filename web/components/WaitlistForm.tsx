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
        className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[15px] font-medium ${
          isDark
            ? "bg-moss/25 text-emerald-100 border border-moss/40"
            : "bg-moss-soft text-moss border border-moss/20"
        }`}
      >
        <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
        You&apos;re on the list. We&apos;ll email you at launch.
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
          className={`flex-1 min-w-0 rounded-full px-5 py-3 text-[15px] outline-none transition-[border-color,background-color,box-shadow] duration-150 ${
            isDark
              ? "bg-white/10 border border-white/15 text-warm-50 placeholder:text-warm-300/75 focus:border-warm-400 focus:bg-white/15"
              : "bg-white border border-warm-200 text-warm-900 placeholder:text-warm-400 focus:border-warm-500 focus:ring-4 focus:ring-warm-500/10"
          }`}
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className={`rounded-full px-6 py-3 text-[15px] font-semibold transition-colors duration-150 disabled:opacity-50 whitespace-nowrap cursor-pointer ${
            isDark
              ? "bg-white hover:bg-sky-50 text-[#134659] shadow-sm"
              : "bg-warm-900 hover:bg-warm-800 text-warm-50 shadow-sm"
          }`}
        >
          {status === "submitting" ? "Joining..." : "Notify me"}
        </button>
      </form>
      {status === "error" && errorMsg && (
        <p className="mt-2 text-coral text-[13px] text-center">{errorMsg}</p>
      )}
    </div>
  );
}
