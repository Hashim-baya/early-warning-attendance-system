import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Early Warning Attendance + Retention System",
  description: "Offline-first attendance and early warning system for student retention"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
