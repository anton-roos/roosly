import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/site/SiteShell";
import styles from "@/components/site/site.module.css";

export const metadata: Metadata = {
  title: "Connect WhatsApp",
  description: "Connect your business’s WhatsApp account to Roosly.",
};

const results: Record<string, { heading: string; message: string; retry: boolean }> = {
  connected: {
    heading: "WhatsApp is connected",
    message: "Thank you. Your WhatsApp Business account is now linked to Roosly. We’ll be in touch about the next steps.",
    retry: false,
  },
  pending: {
    heading: "We’re checking your signup",
    message: "Meta sent you back to us, but we couldn’t confirm the connection straight away. We’ll check it and get in touch if anything is missing.",
    retry: false,
  },
  cancelled: {
    heading: "Signup not finished",
    message: "You left before the end, so nothing was connected. You can start again whenever you’re ready.",
    retry: true,
  },
  error: {
    heading: "We couldn’t connect WhatsApp",
    message: "Something went wrong while finishing your signup. Please try again. If it keeps happening, let us know.",
    retry: true,
  },
};

export default async function WhatsAppPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const { status } = await searchParams;
  const result =
    typeof status === "string" && Object.hasOwn(results, status) ? results[status] : undefined;
  const signupUrl = process.env.META_SIGNUP_URL;

  return (
    <SiteShell>
      <article className={styles.legal}>
        <h1>{result?.heading ?? "Connect WhatsApp"}</h1>
        <p>
          {result?.message ??
            "Link your business’s WhatsApp account to Roosly. You’ll do this on Meta’s website, then come back here."}
        </p>
        {!result && (
          <>
            <h2>What you’ll need</h2>
            <ul>
              <li>A Facebook login that can manage your business</li>
              <li>Your business’s name, address and website</li>
              <li>The phone with your WhatsApp number on it</li>
              <li>If you use the WhatsApp Business app, version 2.24.17 or newer</li>
            </ul>
          </>
        )}
        {(!result || result.retry) && signupUrl && (
          <p>
            <a href={signupUrl} className={styles.button} data-track="whatsapp:start">
              {result ? "Try again" : "Continue to Meta"}
            </a>
          </p>
        )}
        {(!result || result.retry) && !signupUrl && <p>Signup isn’t open yet.</p>}
        <p>
          Questions? <Link href="/#contact">Contact us</Link>.
        </p>
      </article>
    </SiteShell>
  );
}
