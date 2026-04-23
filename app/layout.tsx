import type { Metadata } from "next";
import "./globals.css";
import { NavBar } from "@/components/layout/NavBar";

export const metadata: Metadata = {
  title: "Alt Connections",
  description:
    "Workshop imports daily human-made NYT board words. Speed Rounds uses original boards created for this site."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>
        <div className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <NavBar />
          {children}
        </div>
      </body>
    </html>
  );
}
