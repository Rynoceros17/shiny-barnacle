import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "10s • 1m • 5m Drawing Challenge",
  description: "A fast, addictive drawing challenge",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
