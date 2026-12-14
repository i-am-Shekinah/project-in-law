import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast-provider";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "GOD NO GO SHAME US™ | Luxury Christmas Boyfriend Concierge",
    template: "%s | GOD NO GO SHAME US™",
  },
  description:
    "Your family deserves answers. You deserve peace. A satirical Nigerian luxury Christmas companion concierge experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-ivory text-charcoal font-sans">
        <ClerkProvider
          appearance={{
            theme: shadcn,
            variables: {
              colorPrimary: "#102B25",
              colorBackground: "#FFFFFF",
              colorForeground: "#242622",
              colorRing: "#C5A46D",
              borderRadius: "0.5rem",
              fontFamily: "var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif",
            },
          }}
        >
          <ToastProvider>{children}</ToastProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
