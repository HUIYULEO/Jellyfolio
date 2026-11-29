import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy · JellyFolio",
  description:
    "How JellyFolio collects, uses, and protects your information.",
};

export default function PrivacyPage() {
  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-10 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs font-medium text-warm-700 hover:text-warm-900 transition-colors"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      <header className="mt-6 pb-6 border-b border-warm-200">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-warm-600">
          Legal
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-warm-900">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs font-mono text-warm-600">
          Last updated: 2026
        </p>
      </header>

      <div className="mt-8 space-y-7 text-sm sm:text-[15px] leading-relaxed text-warm-800">
        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            1. Information We Collect
          </h2>
          <p>
            You can browse JellyFolio catalog pages, valuations, and sales
            history without creating an account. We only collect personal
            information when you voluntarily provide it:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-warm-700">
            <li>
              <strong className="font-medium text-warm-900">
                Waitlist email address:
              </strong>{" "}
              Submitted through our early-access signup forms, along with basic
              signup context (such as page source and referrer).
            </li>
            <li>
              <strong className="font-medium text-warm-900">
                Direct correspondence:
              </strong>{" "}
              Any email or collector photo submission you choose to send to{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="underline underline-offset-2 hover:text-warm-900"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            2. How We Use Information
          </h2>
          <p>
            We use waitlist emails solely to notify you about JellyFolio product
            launches, major updates, and early-access invitations. We do not
            sell, rent, or trade your email address to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            3. Hosting &amp; Infrastructure
          </h2>
          <p>
            JellyFolio is hosted on Vercel and stores application and waitlist
            records in Supabase (PostgreSQL). Standard server logs (such as IP
            address and request timestamps) may be processed temporarily by our
            hosting providers for security, reliability, and abuse prevention.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            4. Your Choices &amp; Data Deletion
          </h2>
          <p>
            You may request to unsubscribe or have your email address deleted
            from our waitlist database at any time by contacting{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="underline underline-offset-2 text-warm-900 hover:text-warm-600"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
