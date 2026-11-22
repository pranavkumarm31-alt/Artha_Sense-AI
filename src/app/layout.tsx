import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { IndicatorDataProvider } from "@/components/providers/indicator-data-provider";
import { SettingsProvider } from "@/components/providers/settings-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ArthaSense AI — Economic Intelligence & Decision Support",
  description:
    "Institutional macroeconomic intelligence, statistical forecasting, scenario simulation, and evidence-grounded research tracking India's official economic observations.",
  keywords: [
    "ArthaSense AI",
    "India",
    "GDP",
    "CPI",
    "WPI",
    "IIP",
    "economic indicators",
    "MoSPI",
    "macroeconomic forecasting",
    "decision support",
  ],
  authors: [{ name: "ArthaSense AI" }],
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📊</text></svg>",
        type: "image/svg+xml",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Blocking theme initialization script to prevent light-to-dark theme flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var theme = stored === 'light' || stored === 'dark' ? stored : (prefersDark ? 'dark' : 'light');
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                  var settings = JSON.parse(localStorage.getItem('artha-sense-client-settings-v1') || '{}');
                  if (settings.density === 'compact') {
                    document.documentElement.setAttribute('data-density', 'compact');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-bg text-fg`}
      >
        <ThemeProvider>
          <SettingsProvider>
            <IndicatorDataProvider>
              <AppShell>{children}</AppShell>
              <Toaster richColors position="bottom-right" />
            </IndicatorDataProvider>
          </SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
