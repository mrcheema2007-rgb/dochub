import type { Metadata } from "next";
import { Manrope, Cormorant_Garamond } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: "Doctor Hub",
  description: "Healthcare consultation and patient history management platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(manrope.variable, cormorant.variable, "min-h-screen font-sans")}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
