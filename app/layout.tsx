import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "نظام تدبير الشكايات",
  description: "نظام تدبير الشكايات - المملكة المغربية",
  icons: {
    icon: "/logo.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
