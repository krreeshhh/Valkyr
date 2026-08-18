import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Valkyr | Smart Campus Event Management",
  description: "Advanced AI-powered platform for managing campus events, registrations, and engagement.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // In a real app, we'd check auth here to decide which sidebar to show
  // For now, let's assume a default or handle it in specific page layouts
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        <div className="flex min-h-screen">
          {/* Main App Container */}
          <main className="flex-1 flex flex-col min-w-0">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
