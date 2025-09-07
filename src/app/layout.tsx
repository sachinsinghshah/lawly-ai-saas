import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LawlyAI - AI Compliance & Legal Automation SaaS",
  description:
    "Streamline your legal compliance with AI-powered contract generation, compliance calendars, and legal assistance.",
  keywords: ["legal", "compliance", "AI", "automation", "contracts", "SaaS"],
  authors: [{ name: "LawlyAI Team" }],
  creator: "LawlyAI",
  publisher: "LawlyAI",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://lawly.ai",
    title: "LawlyAI - AI Compliance & Legal Automation SaaS",
    description:
      "Streamline your legal compliance with AI-powered contract generation, compliance calendars, and legal assistance.",
    siteName: "LawlyAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "LawlyAI - AI Compliance & Legal Automation SaaS",
    description:
      "Streamline your legal compliance with AI-powered contract generation, compliance calendars, and legal assistance.",
    creator: "@lawlyai",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
