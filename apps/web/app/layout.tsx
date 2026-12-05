import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme-context";
import { AuthProvider } from "@/lib/auth-context";
import { AppShellWrapper } from "@/components/layout/AppShellWrapper";

export const metadata: Metadata = {
  metadataBase: new URL("https://medha-one.com"),
  title: "MEDHA-ONE: Technical Interview Practice & Code Intelligence Platform",
  description:
    "Deterministic technical interview practice, algorithmic analysis, and system design evaluations engineered for software engineers.",
  keywords: [
    "MEDHA-ONE",
    "Technical Interview Practice",
    "System Design Evaluation",
    "Algorithmic Complexity",
    "Code Sandbox",
    "Developer Career Intelligence"
  ],
  authors: [{ name: "MEDHA-ONE Engineering" }],
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "MEDHA-ONE: Technical Interview Practice & Code Intelligence Platform",
    description: "Building intelligent technology for a better tomorrow.",
    url: "https://medha-one.com",
    siteName: "MEDHA-ONE",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth light" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="shortcut icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
      </head>
      <body className="bg-medha-bg text-medha-text min-h-screen flex flex-col antialiased selection:bg-brand-orange/20 selection:text-brand-orange">
        <ThemeProvider>
          <AuthProvider>
            <AppShellWrapper>{children}</AppShellWrapper>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
