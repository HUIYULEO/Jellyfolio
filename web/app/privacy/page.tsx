import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy policy | JellyFolio",
  description:
    "How JellyFolio collects, uses, and protects your information.",
};

export default function PrivacyPage() {
  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-10 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-[13px] font-medium text-warm-700 hover:text-warm-900 transition-colors duration-150"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to home
      </Link>

      <header className="mt-6 pb-6 border-b border-warm-200">
        <h1
          className="font-serif font-semibold tracking-[-0.03em] text-warm-900 leading-[1.08]"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
        >
          Privacy policy
        </h1>
        <p className="mt-2 text-[13px] text-warm-700">Last updated 2026</p>
      </header>

      <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-warm-800 max-w-[65ch]">
        <section className="space-y-2.5">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Information we collect
          </h2>
          <p>
            You can browse JellyFolio catalog pages, valuations, and sales
            history without creating an account. We only collect personal
            information when you voluntarily provide it:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-warm-700">
            <li>
              <strong className="font-semibold text-warm-900">
                Waitlist email address:
              </strong>{" "}
              Submitted through our early-access signup forms, along with basic
              signup context such as page source and referrer.
            </li>
            <li>
              <strong className="font-semibold text-warm-900">
                Direct correspondence:
              </strong>{" "}
              Any email or collector photo submission you choose to send to{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="underline underline-offset-4 hover:text-warm-900"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            How we use information
          </h2>
          <p>
            We use waitlist emails solely to notify you about JellyFolio product
            launches, major updates, and early-access invitations. We do not
            sell, rent, or trade your email address to third parties.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Hosting and infrastructure
          </h2>
          <p>
            JellyFolio is hosted on Vercel and stores application and waitlist
            records in Supabase (PostgreSQL). Standard server logs such as IP
            address and request timestamps may be processed temporarily by our
            hosting providers for security, reliability, and abuse prevention.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Your choices and data deletion
          </h2>
          <p>
            You may request to unsubscribe or have your email address deleted
            from our waitlist database at any time by contacting{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="underline underline-offset-4 text-warm-900 hover:text-warm-500"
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
