import { Commissioner } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import Mark from "./Mark";
import SiteAnalytics from "./SiteAnalytics";
import styles from "./site.module.css";

const commissioner = Commissioner({
  subsets: ["latin"],
  axes: ["FLAR", "VOLM"],
  variable: "--font-site",
});

const socials = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/antonroos/" },
  { id: "github", label: "GitHub", href: "https://github.com/anton-roos" },
  { id: "x", label: "X", href: "https://x.com/antonieroos" },
];

/** Header, footer, type and analytics shared by every public page. */
export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className={`${commissioner.variable} ${styles.site}`}>
      <a href="#main" className={styles.skip}>Skip to content</a>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <Mark className={styles.brandMark} />
          Roosly
        </Link>
        <nav aria-label="Main">
          <ul className={styles.nav}>
            <li><Link href="/#services" data-track="nav:services">Services</Link></li>
            <li><Link href="/#about" data-track="nav:about">About</Link></li>
            <li><Link href="/#contact" data-track="nav:contact">Contact</Link></li>
          </ul>
        </nav>
      </header>

      <main id="main">{children}</main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Link href="/" className={styles.brand}>
            <Mark className={styles.brandMark} />
            Roosly
          </Link>
          <ul className={styles.footerLinks}>
            <li><Link href="/whatsapp">Connect WhatsApp</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms-of-service">Terms</Link></li>
            <li><Link href="/user-data-deletion">Data deletion</Link></li>
          </ul>
          <ul className={styles.footerLinks}>
            {socials.map((s) => (
              <li key={s.id}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" data-track={`social:${s.id}`}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p>&copy; {new Date().getFullYear()} Roosly</p>
        </div>
      </footer>
      <SiteAnalytics />
    </div>
  );
}
