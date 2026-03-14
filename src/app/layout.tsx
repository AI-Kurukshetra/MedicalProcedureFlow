import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "ProcedureFlow",
  description: "Clinical procedure documentation platform for hospitals, nurses, and physicians.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
