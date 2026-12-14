import type { Metadata, Viewport } from "next";
import "@fontsource-variable/readex-pro";
import "./globals.css";

export const metadata: Metadata = {
  title: "TapFix | دوس على العطل واحجز",
  description: "اختار العطل على مجسم ثلاثي الأبعاد، شوف السعر والميعاد، واحجز.",
};
export const viewport: Viewport = { themeColor: "#04070b", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
