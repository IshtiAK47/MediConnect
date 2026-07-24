import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/providers/SessionProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MediConnect — Unified Hospital Management & AI-Assisted Care",
    template: "%s | MediConnect",
  },
  description:
    "MediConnect is a comprehensive hospital management system with AI-assisted care, appointment booking, prescription management, lab reports, and billing.",
  keywords: ["hospital management", "healthcare", "appointment booking", "medical records", "AI assistant"],
  authors: [{ name: "MediConnect" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://mediconnect.hospital",
    title: "MediConnect — Unified Hospital Management",
    description: "AI-Assisted Hospital Management Platform",
    siteName: "MediConnect",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>
          <SessionProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: "hsl(var(--card))",
                  color: "hsl(var(--foreground))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.75rem",
                  fontSize: "0.875rem",
                },
                success: {
                  iconTheme: {
                    primary: "hsl(142 71% 45%)",
                    secondary: "#fff",
                  },
                },
                error: {
                  iconTheme: {
                    primary: "hsl(0 84% 60%)",
                    secondary: "#fff",
                  },
                },
              }}
            />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
