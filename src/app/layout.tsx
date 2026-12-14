import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TapFix | دوس على العطل واحجز",
  description: "اختار العطل على مجسم ثلاثي الأبعاد، شوف السعر والميعاد، واحجز.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-black text-white antialiased">{children}</body>
    </html>
  );
}
