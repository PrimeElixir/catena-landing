import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import { SiteHeader, SiteFooter } from "@/components/Site";
import "./globals.css";
import "./redesign.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const isPublicRelease = process.env.VERCEL_ENV === "production";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.catenaos.com"),
  title: {
    default: "Catena | Pre-Litigation Operations for Plaintiff Personal Injury Firms",
    template: "%s | Catena",
  },
  description:
    "Managed pre-litigation operations for plaintiff injury firms. AI that works under your firm's rules, supervised by Catena operators, carries intake, treatment tracking, records, itemized bills and demand prep alongside the case system you already use.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Catena",
    locale: "en_US",
    url: "https://www.catenaos.com",
    title: "Catena | Pre-Litigation Operations for Plaintiff Personal Injury Firms",
    description:
      "Managed pre-litigation operations for plaintiff injury firms. Your pre-lit files keep moving. Only the decisions reach your desk.",
    images: [
      {
        url: "/catena-social.png",
        width: 1200,
        height: 630,
        alt: "Catena Pre-Litigation Operations Platform for Plaintiff PI Firms",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Catena | Pre-Litigation Operations for Plaintiff Personal Injury Firms",
    description:
      "Managed pre-litigation operations for plaintiff injury firms. Your pre-lit files keep moving. Only the decisions reach your desk.",
    images: ["/catena-social.png"],
  },
  robots: isPublicRelease
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
