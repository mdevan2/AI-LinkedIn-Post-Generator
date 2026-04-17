import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://usepostpilot.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "PostPilot — AI LinkedIn Post Generator",
  description:
    "Generate scroll-stopping LinkedIn posts in 8 seconds. AI trained on what works in 2026. Free to start, $19/mo unlimited.",
  openGraph: {
    title: "PostPilot — AI LinkedIn Post Generator",
    description:
      "Generate scroll-stopping LinkedIn posts in 8 seconds. AI trained on what works in 2026.",
    url: APP_URL,
    siteName: "PostPilot",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PostPilot — AI LinkedIn Post Generator",
    description: "Generate scroll-stopping LinkedIn posts in 8 seconds.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
