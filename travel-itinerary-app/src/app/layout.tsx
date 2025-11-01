import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WanderWise • Plan Your Perfect Trip",
  description:
    "Plan trips with flights, hotels, and activities. Wishlist, cart, and checkout.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased app-gradient min-h-screen text-white`}
      >
        {/* Main Content Area */}
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
