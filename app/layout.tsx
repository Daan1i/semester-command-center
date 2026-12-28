import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { SemesterProvider } from "@/lib/semester-store";
import "./globals.css";

export const metadata: Metadata = {
  title: "Semesterspace | Student Command Center",
  description: "A thoughtful home for courses, attendance, and assignments.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SemesterProvider>
          <AppShell>{children}</AppShell>
        </SemesterProvider>
      </body>
    </html>
  );
}
