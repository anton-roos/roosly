import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import Providers from "@/components/Providers";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ff033e',
};

export const metadata: Metadata = {
  title: {
    default: "Roosly: websites, apps and software",
    template: "%s | Roosly",
  },
  description: "Roosly designs, builds and looks after websites, apps and custom software, and advises on technology and AI.",
  keywords: ['web development', 'website hosting', 'custom software', 'mobile apps', 'AI consulting', 'technical consulting'],
  authors: [{ name: 'Roosly' }],
  creator: 'Roosly',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://roosly.com',
    title: 'Roosly: websites, apps and software',
    description: 'Websites, apps and software built around your business',
    siteName: 'Roosly',
  },
  twitter: {
    card: 'summary',
    title: 'Roosly: websites, apps and software',
    description: 'Websites, apps and software built around your business',
    creator: '@antonieroos',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Providers>
          {children}
        </Providers>
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}', {
                  page_path: window.location.pathname,
                });
              `}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
