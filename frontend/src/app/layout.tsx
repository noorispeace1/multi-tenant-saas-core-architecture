import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { SmoothCursor } from "@/components/ui/SmoothCursor";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Softlligence Cloud — Multi-Tenant SaaS Core",
  description: "Multi-Tenant SaaS Core Architecture with Dynamic Feature Gating & RBAC",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://softlligence-saas-api.vercel.app"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://softlligence-saas-api.vercel.app" />
      </head>
      <body className="min-h-full flex flex-col">
        <SmoothCursor />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
