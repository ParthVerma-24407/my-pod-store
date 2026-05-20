import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar"; // <-- Import the Navbar component here
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans-gradient",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono-gradient",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Print-on-Demand Logistics Hub",
  description: "Custom storefront paired with automated Porter fleet dispatch optimization channels",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-black`}>
        {/* Global Nav Bar Header runs at the top of every screen hierarchy */}
        <Navbar /> 
        
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}