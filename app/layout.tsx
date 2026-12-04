import { Toaster } from "sonner";
import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";

import ScrollReveal from "@/components/ScrollReveal";

import "./globals.css";

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PrepWise",
    template: "%s · PrepWise",
  },
  description: "An AI-powered platform for preparing for mock interviews",
  applicationName: "PrepWise",
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${monaSans.className} antialiased pattern`}>
        {children}

        <ScrollReveal />
        <Toaster theme="dark" />
      </body>
    </html>
  );
}
