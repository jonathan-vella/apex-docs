import "./global.css";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { RootProvider } from "fumadocs-ui/provider/next";
import type { ReactNode } from "react";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://apexops.pro"),
  title: {
    default: "APEX: Azure Platform Engineering Plugin for GitHub Copilot",
    template: "%s | APEX",
  },
  description:
    "Plan, govern, price, and verify Azure infrastructure in GitHub Copilot with the APEX Agent Plugin.",
  icons: {
    icon: "/images/favicon.svg",
  },
  openGraph: {
    title: "APEX: Azure Platform Engineering Plugin for GitHub Copilot",
    description:
      "Plan, govern, price, and verify Azure infrastructure in GitHub Copilot with the APEX Agent Plugin.",
    images: ["/images/og-card.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/og-card.png"],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <RootProvider
          theme={{ defaultTheme: "system" }}
          search={{
            options: {
              type: "static",
              api: "/api/search.json",
            },
          }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
