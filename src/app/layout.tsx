import "./globals.css";
import { ThemeProvider } from "next-themes";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AuthCookieSync } from "@/components/AuthCookieSync";

export const metadata = {
  title: "FocusOne — Un projet phare",
  description: "Anti-shiny-object: 1 projet phare + 3 tâches/jour",
  themeColor: "#0b0e14",
  other: { "color-scheme": "dark" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
        <SpeedInsights />
        <AuthCookieSync />
      </body>
    </html>
  );
}
