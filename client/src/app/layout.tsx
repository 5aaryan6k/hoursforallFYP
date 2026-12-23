import type { Metadata, Viewport } from "next";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#4B42C2",
};

export const metadata: Metadata = {
  title: "Hours | Share your time, get your time",
  description:
    "Hours connects people who have skills to share with people who need them. Help someone, earn time credits, and spend them when you need help yourself.",
  keywords: [
    "Hours",
    "time banking",
    "skill exchange",
    "service exchange",
    "credit-based platform",
    "community learning",
  ],
  openGraph: {
    title: "Hours | Share your time, get your time",
    description:
      "Exchange skills, mentorship, and practical services through a transparent time-credit system.",
    type: "website",
    siteName: "Hours",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hours | Share your time, get your time",
    description:
      "Your time has value. Share it, earn it, use it.",
  },
  alternates: {
    types: {
      "text/plain": "/llms.txt",
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-[#FDFBF7] font-sans text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />
          <main id="top" className="flex-1">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
